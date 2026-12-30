import type { Socket } from 'socket.io-client';
import type { MediaStream } from 'react-native-webrtc';
import { initialCallState, useCallStore, type PeerLinkState } from '@/store/useCallStore';
import { toast } from '@/lib/toast';
import { CallMesh } from './call-mesh';
import { iceServers, openMedia, type IceServer } from './call-media';
import { applyScopeUpdate } from './call-scopes';
import { callRequest, setCallSocket } from './call-socket';
import {
  CALL_EVENTS,
  CALL_REQUESTS,
  type CallEndedEvent,
  type CallEndReason,
  type CallEntry,
  type CallJoinedEvent,
  type CallLeftEvent,
  type CallMediaEvent,
  type CallParticipant,
  type CallRingStopEvent,
  type CallScopeUpdate,
  type CallSignal,
  type CallSignalEvent,
  type CallSummary,
  type CallTarget,
} from './call.types';

/*
 * The app's one call engine (docs/calls.md). Screens never use it directly: they call useCall().
 * It is master-web's `lib/call/call-engine.ts` with the browser parts taken out — react-native-webrtc
 * plays the others' sound itself, so there is no <audio> element and nothing to unblock.
 *
 * Over the app's 200-line bar on purpose: this is one state machine — a call is started, answered, repaired,
 * reconnected and ended by the same few fields, and cutting it in half would mean two files writing the same
 * state. What could stand alone already does: the WebRTC mesh (call-mesh.ts), the microphone and the TURN list
 * (call-media.ts), which calls are running where (call-scopes.ts), and asking the server (call-socket.ts).
 */

const ENDED_SCREEN_MS = 2_500;
/** How long a dropped socket may take to come back before this device gives up on the call. */
const REJOIN_TIMEOUT_MS = 30_000;

type FinishReason = CallEndReason | 'failed' | 'disconnected';

const END_TEXT: Record<FinishReason, string> = {
  ended: 'Call ended',
  cancelled: 'Call cancelled',
  'no-answer': 'Nobody answered',
  declined: 'The call was declined',
  moved: 'The call is running on another device',
  failed: 'The call could not be made',
  disconnected: 'Disconnected, call ended',
};

const set = useCallStore.setState;
const get = useCallStore.getState;

class CallEngine {
  private socket: Socket | null = null;
  private ice: IceServer[] = [];
  private endedTimer: ReturnType<typeof setTimeout> | null = null;
  private rejoinTimer: ReturnType<typeof setTimeout> | null = null;

  private mesh = new CallMesh({
    sendSignal: (toSocketId, signal) => this.sendSignal(toSocketId, signal),
    mySocketId: () => this.socket?.id,
    iceServers: () => this.ice,
    localStream: () => get().localStream,
    wantsVideo: () => get().call?.kind === 'VIDEO',
    isReconnecting: () => get().status === 'reconnecting',
    onPeerState: (socketId, state) => this.setPeerState(socketId, state),
    onRemoteStream: (socketId, stream) => this.setRemoteStream(socketId, stream),
  });

  /** Listen on the app's chat socket (useCallSignals does this once). Returns the cleanup. */
  bind(socket: Socket) {
    this.socket = socket;
    setCallSocket(socket);
    const handlers: [string, (payload: never) => void][] = [
      [CALL_EVENTS.incoming, this.onIncoming],
      [CALL_EVENTS.ringStop, this.onRingStop],
      [CALL_EVENTS.participantJoined, this.onParticipantJoined],
      [CALL_EVENTS.participantLeft, this.onParticipantLeft],
      [CALL_EVENTS.media, this.onMedia],
      [CALL_EVENTS.signal, this.onSignal],
      [CALL_EVENTS.ended, this.onEnded],
      [CALL_EVENTS.scopeUpdate, this.onScopeUpdate],
      ['disconnect', this.onSocketDisconnect],
      ['connect', this.onSocketConnect],
    ];
    for (const [event, handler] of handlers) socket.on(event, handler as (...args: unknown[]) => void);
    return () => {
      for (const [event, handler] of handlers) socket.off(event, handler as (...args: unknown[]) => void);
      if (this.socket === socket) {
        this.socket = null;
        setCallSocket(null);
      }
    };
  }

  /** Call from a place: an order's chat (group) or a support thread (1-to-1). Throws a line the person can read. */
  async start(target: CallTarget) {
    if (this.isBusy()) throw new Error('You are already on a call');
    const kind = target.kind ?? 'AUDIO';
    set({ status: 'connecting', endedReason: null, minimized: false });
    try {
      await this.prepare(kind === 'VIDEO');
      const result = await callRequest<CallEntry>(CALL_REQUESTS.start, { ...target, kind });
      this.enterCall(result.call, result.peers);
    } catch (error) {
      this.cleanup();
      throw error;
    }
  }

  /** Answer a ringing call, or join a group call that is running (also one missed earlier). */
  async join(call: Pick<CallSummary, 'id' | 'kind'>) {
    if (get().call?.id === call.id && this.isBusy()) return;
    if (this.isBusy()) throw new Error('End the call you are on first');
    set((state) => ({
      status: 'connecting',
      endedReason: null,
      minimized: false,
      incoming: state.incoming.filter((one) => one.id !== call.id),
    }));
    try {
      await this.prepare(call.kind === 'VIDEO');
      const result = await callRequest<CallEntry>(CALL_REQUESTS.join, { callId: call.id });
      this.enterCall(result.call, result.peers);
    } catch (error) {
      this.cleanup();
      throw error;
    }
  }

  decline(callId: string) {
    set((state) => ({ incoming: state.incoming.filter((one) => one.id !== callId) }));
    void callRequest(CALL_REQUESTS.decline, { callId }).catch(() => undefined);
  }

  hangUp() {
    const call = get().call;
    if (!call) return;
    void callRequest(CALL_REQUESTS.leave, { callId: call.id }).catch(() => undefined);
    this.finish('ended');
  }

  toggleMute() {
    const muted = !get().muted;
    get().localStream?.getAudioTracks().forEach((track) => (track.enabled = !muted));
    set({ muted });
    this.sendMedia();
  }

  toggleCamera() {
    const tracks = get().localStream?.getVideoTracks() ?? [];
    if (tracks.length === 0) return;
    const cameraOff = !get().cameraOff;
    tracks.forEach((track) => (track.enabled = !cameraOff));
    set({ cameraOff });
    this.sendMedia();
  }

  // ---- socket events ---------------------------------------------------------------------------------------

  private onIncoming = (call: CallSummary) => {
    this.noteClock(call);
    if (get().call?.id === call.id) return;
    set((state) => ({ incoming: [...state.incoming.filter((one) => one.id !== call.id), call] }));
  };

  private onRingStop = ({ callId, reason }: CallRingStopEvent) => {
    const missed = get().incoming.find((one) => one.id === callId);
    set((state) => ({ incoming: state.incoming.filter((one) => one.id !== callId) }));
    // Not picked up in time, but the group call goes on: offer to join, as the web does (the chat's bar says the same).
    if (reason === 'timeout' && missed?.mode === 'GROUP' && get().call?.id !== callId) {
      toast.show({
        lead: 'Missed call',
        body: 'The call is still running — {where}',
        values: { where: missed.title },
        duration: 15_000,
        action: {
          label: 'Join',
          onPress: () => {
            void this.join(missed).catch((error: Error) => toast.error(error.message));
          },
        },
      });
    }
  };

  private onParticipantJoined = ({ callId, participant, call }: CallJoinedEvent) => {
    if (get().call?.id !== callId) return;
    this.noteClock(call);
    // They send the offer; this side waits and answers.
    set((state) => ({
      call,
      status: state.status === 'reconnecting' ? 'reconnecting' : 'active',
      peers: { ...state.peers, [participant.socketId]: participant },
      peerStates: { ...state.peerStates, [participant.socketId]: 'connecting' },
    }));
  };

  private onParticipantLeft = ({ callId, socketId, call }: CallLeftEvent) => {
    if (get().call?.id !== callId) return;
    this.dropPeer(socketId);
    set({ call });
  };

  private onMedia = ({ callId, socketId, muted, cameraOff }: CallMediaEvent) => {
    if (get().call?.id !== callId) return;
    set((state) =>
      state.peers[socketId]
        ? { peers: { ...state.peers, [socketId]: { ...state.peers[socketId], muted, cameraOff } } }
        : {}
    );
  };

  private onSignal = ({ callId, fromSocketId, signal }: CallSignalEvent) => {
    if (get().call?.id !== callId) return;
    this.mesh.handleSignal(fromSocketId, signal);
  };

  private onEnded = ({ callId, reason }: CallEndedEvent) => {
    set((state) => ({ incoming: state.incoming.filter((one) => one.id !== callId) }));
    if (get().call?.id === callId) this.finish(reason);
  };

  private onScopeUpdate = (update: CallScopeUpdate) => applyScopeUpdate(update);

  /** The socket dropped: keep the call (sound may still flow) and come back into it when the socket returns. */
  private onSocketDisconnect = (reason: string) => {
    set({ incoming: [] });
    if (!get().call || !this.isBusy()) return;
    if (reason === 'io client disconnect') {
      this.finish('ended');
      return;
    }
    set({ status: 'reconnecting' });
    if (this.rejoinTimer) clearTimeout(this.rejoinTimer);
    this.rejoinTimer = setTimeout(() => {
      if (get().status === 'reconnecting') this.finish('disconnected');
    }, REJOIN_TIMEOUT_MS);
  };

  private onSocketConnect = () => {
    const call = get().call;
    if (!call || get().status !== 'reconnecting') return;
    callRequest<CallEntry>(CALL_REQUESTS.join, { callId: call.id })
      .then((result) => {
        if (this.rejoinTimer) clearTimeout(this.rejoinTimer);
        this.rejoinTimer = null;
        this.enterCall(result.call, result.peers);
        this.sendMedia();
      })
      .catch(() => this.finish('ended'));
  };

  // ---- inside ----------------------------------------------------------------------------------------------

  private async prepare(withVideo: boolean) {
    const [media, ice] = await Promise.all([openMedia(withVideo), iceServers()]);
    this.ice = ice;
    set({
      localStream: media.stream,
      muted: false,
      cameraOff: media.noCamera || !withVideo,
      noCamera: media.noCamera,
    });
    if (media.noCamera) toast.info('The camera could not start; the call is audio only');
  }

  private enterCall(call: CallSummary, peers: CallParticipant[]) {
    this.noteClock(call);
    // Coming back after a reconnect: the old links belonged to the old socket.
    this.mesh.closeAll();
    set({
      call,
      peers: Object.fromEntries(peers.map((peer) => [peer.socketId, peer])),
      peerStates: Object.fromEntries(peers.map((peer) => [peer.socketId, 'connecting' as PeerLinkState])),
      remoteStreams: {},
      status: peers.length > 0 || call.startedAt ? 'active' : 'outgoing',
    });
    // The newcomer offers to everyone already in.
    for (const peer of peers) this.mesh.offerTo(peer.socketId);
  }

  private setPeerState(socketId: string, state: PeerLinkState) {
    set((current) => (current.peers[socketId] ? { peerStates: { ...current.peerStates, [socketId]: state } } : {}));
    if (state === 'connected') {
      const status = get().status;
      if (status === 'connecting' || status === 'outgoing') set({ status: 'active' });
    }
  }

  private setRemoteStream(socketId: string, stream: MediaStream | null) {
    set((state) => {
      const remoteStreams = { ...state.remoteStreams };
      if (stream) remoteStreams[socketId] = stream;
      else delete remoteStreams[socketId];
      return { remoteStreams };
    });
  }

  private dropPeer(socketId: string) {
    this.mesh.close(socketId);
    set((state) => {
      const peers = { ...state.peers };
      const peerStates = { ...state.peerStates };
      const remoteStreams = { ...state.remoteStreams };
      delete peers[socketId];
      delete peerStates[socketId];
      delete remoteStreams[socketId];
      return { peers, peerStates, remoteStreams };
    });
  }

  private isBusy() {
    const { status } = get();
    return status !== 'idle' && status !== 'ended';
  }

  private noteClock(call: CallSummary) {
    const serverNow = Date.parse(call.serverNow);
    if (Number.isFinite(serverNow)) set({ clockSkew: serverNow - Date.now() });
  }

  private sendSignal(toSocketId: string, signal: CallSignal) {
    const call = get().call;
    if (!call) return;
    void callRequest(CALL_REQUESTS.signal, { callId: call.id, toSocketId, signal }).catch(() => undefined);
  }

  private sendMedia() {
    const { call, muted, cameraOff } = get();
    if (call) {
      void callRequest(CALL_REQUESTS.media, { callId: call.id, muted, cameraOff }).catch(() => undefined);
    }
  }

  /** Close everything and say why the call ended, for a moment. */
  private finish(reason: FinishReason) {
    this.cleanup();
    set({ status: 'ended', endedReason: END_TEXT[reason] });
    if (this.endedTimer) clearTimeout(this.endedTimer);
    this.endedTimer = setTimeout(() => {
      if (get().status === 'ended') set({ status: 'idle', endedReason: null });
    }, ENDED_SCREEN_MS);
  }

  private cleanup() {
    if (this.rejoinTimer) clearTimeout(this.rejoinTimer);
    this.rejoinTimer = null;
    this.mesh.closeAll();
    get().localStream?.getTracks().forEach((track) => track.stop());
    const { incoming, scopeCalls, clockSkew } = get();
    set({ ...initialCallState, incoming, scopeCalls, clockSkew });
  }
}

/** The app makes one call at a time, so it has one engine. */
export const callEngine = new CallEngine();
