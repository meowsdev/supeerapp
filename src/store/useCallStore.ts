import { create } from 'zustand';
import type { MediaStream } from 'react-native-webrtc';
import type { CallParticipant, CallSummary } from '@/features/calls/call.types';

/**
 * idle: no call. outgoing: I started it, nobody answered yet. connecting: joining / microphone starting.
 * active: talking (someone else is in). reconnecting: my connection dropped, coming back into the same call.
 * ended: the short "call ended" moment before the card closes.
 */
export type CallStatus = 'idle' | 'outgoing' | 'connecting' | 'active' | 'reconnecting' | 'ended';

/** The media link to one other person: connecting at first, reconnecting while it is being repaired. */
export type PeerLinkState = 'connecting' | 'connected' | 'reconnecting' | 'failed';

type CallState = {
  /** The call this device is in (or calling out on). */
  call: CallSummary | null;
  status: CallStatus;
  /** Calls ringing for me right now (newest last). */
  incoming: CallSummary[];
  /** The others in my call, by socket id. */
  peers: Record<string, CallParticipant>;
  /** The media link to each of them, by socket id. */
  peerStates: Record<string, PeerLinkState>;
  /** Their video, by socket id. Sound plays by itself; only a picture needs a stream here. */
  remoteStreams: Record<string, MediaStream>;
  localStream: MediaStream | null;
  muted: boolean;
  cameraOff: boolean;
  /** A video call where my camera could not start: I am in it with audio only. */
  noCamera: boolean;
  /** The call card shrunk to a bar (it stays on top either way). */
  minimized: boolean;
  /** Server clock minus this device's clock, in ms (from the last call payload). */
  clockSkew: number;
  /** GROUP calls running in each place (`scopeKey(scope, scopeId)`), for the chat's "Join now" bar. */
  scopeCalls: Record<string, CallSummary>;
  /** Why the last call ended, shown for a moment. */
  endedReason: string | null;
};

export const initialCallState: CallState = {
  call: null,
  status: 'idle',
  incoming: [],
  peers: {},
  peerStates: {},
  remoteStreams: {},
  localStream: null,
  muted: false,
  cameraOff: true,
  noCamera: false,
  minimized: false,
  clockSkew: 0,
  scopeCalls: {},
  endedReason: null,
};

/** Written only by features/calls/call-engine.ts (and the card's minimize); screens read it through useCall. */
export const useCallStore = create<CallState>()(() => initialCallState);
