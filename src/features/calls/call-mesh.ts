import {
  MediaStream,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from 'react-native-webrtc';
import type { PeerLinkState } from '@/store/useCallStore';
import type { CallSignal } from './call.types';
import type { IceServer } from './call-media';

/** The offering side starts repairing a link this long after it dropped; the answering side waits longer. */
const REPAIR_DELAY_OFFERER_MS = 2_500;
const REPAIR_DELAY_ANSWERER_MS = 12_000;
/** Then it checks again this often, up to MAX_REPAIRS times (ICE restarts first, then new links). */
const REPAIR_RECHECK_MS = 8_000;
const ICE_RESTARTS_BEFORE_REBUILD = 2;
const MAX_REPAIRS = 6;

type Link = {
  pc: RTCPeerConnection;
  /** This side sent the last offer (it repairs first). */
  isOfferer: boolean;
  /** Signals of this link, one after another, so a candidate never races its offer. */
  queue: Promise<void>;
  /** ICE candidates that came before the description they belong to. */
  pending: Record<string, unknown>[];
  repairTimer?: ReturnType<typeof setTimeout>;
  repairs: number;
};

export type MeshDeps = {
  sendSignal: (toSocketId: string, signal: CallSignal) => void;
  mySocketId: () => string | undefined;
  iceServers: () => IceServer[];
  localStream: () => MediaStream | null;
  wantsVideo: () => boolean;
  /** While this device's own socket is down, signals cannot get through: repairs wait. */
  isReconnecting: () => boolean;
  onPeerState: (socketId: string, state: PeerLinkState) => void;
  onRemoteStream: (socketId: string, stream: MediaStream | null) => void;
};

/**
 * The WebRTC mesh: one connection ("link") to every other device in the call.
 * The newcomer offers to everyone already in; the others answer. The server
 * only passes offers, answers and candidates along — the sound goes straight
 * between the phones, or through TURN. Ported from master-web's call-engine.
 */
export class CallMesh {
  private links = new Map<string, Link>();
  /** People whose sound connected once (a later drop reads "reconnecting", never-connected "connecting"). */
  private everConnected = new Set<string>();

  constructor(private readonly deps: MeshDeps) {}

  /** A new link to one device, with this side's offer. `fresh`: it replaces one that could not be repaired. */
  offerTo(socketId: string, fresh = false): void {
    const link = this.create(socketId, true);
    this.run(link, async () => {
      const offer = await link.pc.createOffer({});
      await link.pc.setLocalDescription(offer);
      this.deps.sendSignal(socketId, { type: 'offer', sdp: link.pc.localDescription?.sdp, fresh });
    });
  }

  handleSignal(fromSocketId: string, signal: CallSignal): void {
    const existing = this.links.get(fromSocketId);

    if (signal.type === 'offer' && signal.sdp) {
      // Both sides offered at once: the polite side (lower socket id) gives way, the other ignores this offer.
      const isPolite = (this.deps.mySocketId() ?? '') < fromSocketId;
      if (existing && existing.pc.signalingState === 'have-local-offer' && !isPolite) return;
      const link =
        !existing || signal.fresh || existing.pc.connectionState === 'closed'
          ? this.create(fromSocketId, false)
          : existing;
      const sdp = signal.sdp;
      this.run(link, async () => {
        await link.pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp }));
        await this.flush(link);
        await link.pc.setLocalDescription(await link.pc.createAnswer());
        link.isOfferer = false;
        this.deps.sendSignal(fromSocketId, { type: 'answer', sdp: link.pc.localDescription?.sdp });
      });
      return;
    }

    if (!existing) return;

    if (signal.type === 'answer' && signal.sdp) {
      const sdp = signal.sdp;
      this.run(existing, async () => {
        // An answer to an offer this side already gave up (crossing offers) is old news.
        if (existing.pc.signalingState !== 'have-local-offer') return;
        await existing.pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp }));
        await this.flush(existing);
      });
      return;
    }

    if (signal.type === 'candidate' && signal.candidate) {
      const candidate = signal.candidate;
      this.run(existing, async () => {
        if (!existing.pc.remoteDescription) existing.pending.push(candidate);
        else await existing.pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => undefined);
      });
    }
  }

  close(socketId: string): void {
    const link = this.links.get(socketId);
    if (!link) return;
    if (link.repairTimer) clearTimeout(link.repairTimer);
    this.links.delete(socketId);
    this.everConnected.delete(socketId);
    link.pc.close();
  }

  closeAll(): void {
    for (const socketId of [...this.links.keys()]) this.close(socketId);
    this.everConnected.clear();
  }

  // ---- inside ----------------------------------------------------------------------------------------------

  private create(socketId: string, isOfferer: boolean): Link {
    this.close(socketId);
    const pc = new RTCPeerConnection({ iceServers: this.deps.iceServers() });
    const link: Link = { pc, isOfferer, queue: Promise.resolve(), pending: [], repairs: 0 };
    this.links.set(socketId, link);

    const local = this.deps.localStream();
    local?.getTracks().forEach((track) => pc.addTrack(track, local));
    // A video call without my camera: still receive theirs.
    if (isOfferer && this.deps.wantsVideo() && !local?.getVideoTracks().length) {
      pc.addTransceiver('video', { direction: 'recvonly' });
    }

    const isCurrent = () => this.links.get(socketId) === link;
    pc.addEventListener('icecandidate', (event) => {
      const candidate = event.candidate;
      if (candidate && isCurrent()) {
        this.deps.sendSignal(socketId, { type: 'candidate', candidate: candidate.toJSON() });
      }
    });
    pc.addEventListener('track', (event) => {
      if (isCurrent()) this.deps.onRemoteStream(socketId, event.streams?.[0] ?? null);
    });
    pc.addEventListener('connectionstatechange', () => {
      if (isCurrent()) this.onState(socketId, link);
    });
    return link;
  }

  private onState(socketId: string, link: Link) {
    const state = link.pc.connectionState;
    if (state === 'connected') {
      if (link.repairTimer) clearTimeout(link.repairTimer);
      link.repairTimer = undefined;
      link.repairs = 0;
      this.everConnected.add(socketId);
      this.deps.onPeerState(socketId, 'connected');
      return;
    }
    if (state === 'disconnected' || state === 'failed') {
      this.deps.onPeerState(socketId, this.everConnected.has(socketId) ? 'reconnecting' : 'connecting');
      this.scheduleRepair(socketId, link.isOfferer ? REPAIR_DELAY_OFFERER_MS : REPAIR_DELAY_ANSWERER_MS);
    }
  }

  private scheduleRepair(socketId: string, delay: number) {
    const link = this.links.get(socketId);
    if (!link || link.repairTimer) return;
    link.repairTimer = setTimeout(() => {
      link.repairTimer = undefined;
      if (this.links.get(socketId) !== link || link.pc.connectionState === 'connected') return;
      // The rejoin after a reconnect rebuilds every link anyway.
      if (this.deps.isReconnecting()) return;
      this.repair(socketId, link);
    }, delay);
  }

  /** ICE restart on the same link first; if that does not help, a brand-new link. Gives up after MAX_REPAIRS. */
  private repair(socketId: string, link: Link) {
    const attempt = link.repairs + 1;
    if (attempt > MAX_REPAIRS) {
      this.deps.onPeerState(socketId, 'failed');
      return;
    }
    if (attempt <= ICE_RESTARTS_BEFORE_REBUILD && link.pc.signalingState === 'stable') {
      link.repairs = attempt;
      link.isOfferer = true;
      this.run(link, async () => {
        await link.pc.setLocalDescription(await link.pc.createOffer({ iceRestart: true }));
        this.deps.sendSignal(socketId, { type: 'offer', sdp: link.pc.localDescription?.sdp });
      });
      this.scheduleRepair(socketId, REPAIR_RECHECK_MS);
      return;
    }
    this.offerTo(socketId, true);
    const rebuilt = this.links.get(socketId);
    if (rebuilt) rebuilt.repairs = attempt;
    this.scheduleRepair(socketId, REPAIR_RECHECK_MS);
  }

  private async flush(link: Link) {
    for (const candidate of link.pending.splice(0)) {
      await link.pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => undefined);
    }
  }

  /** One signalling step after the previous one finished. A failure is logged, never thrown. */
  private run(link: Link, step: () => Promise<void>) {
    link.queue = link.queue.then(step).catch((error: unknown) => {
      if (__DEV__) console.warn('call signalling step failed', error);
    });
  }
}
