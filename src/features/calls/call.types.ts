/*
 * Calls (WebRTC over the /chat socket). The backend keeps the same shapes in
 * master-backend/src/modules/calls/call.types.ts, and master-web the same file
 * again in lib/call/call-types.ts. Guide: docs/calls.md.
 */

/**
 * Where a call is started from. ORDER: the order's chat tab (group). SUPPORT: a support thread (1-to-1).
 * CHAT: a thread with one partner, from the Inbox (1-to-1, owner 2026-12-31).
 */
export type CallScope = 'ORDER' | 'SUPPORT' | 'CHAT';
export type CallKind = 'AUDIO' | 'VIDEO';
export type CallMode = 'GROUP' | 'DIRECT';

/** What a screen passes to startCall(): the place, its id (order id / support thread id), and audio or video. */
export type CallTarget = {
  scope: CallScope;
  scopeId: string;
  kind?: CallKind;
};

export type CallParticipant = {
  socketId: string;
  userId: string;
  name: string;
  /** Profile photo (support staff: the company logo). */
  photo?: string | null;
  joinedAt: string;
  muted: boolean;
  cameraOff: boolean;
};

export type CallSummary = {
  id: string;
  scope: CallScope;
  scopeId: string;
  mode: CallMode;
  kind: CallKind;
  title: string;
  caller: { userId: string; name: string; photo?: string | null };
  /** DIRECT calls: the side that was called, for the caller's own card. */
  peer?: { name: string; photo?: string | null } | null;
  createdAt: string;
  startedAt: string | null;
  maxParticipants: number;
  participants: CallParticipant[];
  /** The server's clock when sent: every device shows the same call time, whatever its own clock says. */
  serverNow: string;
};

/** A GROUP call started, changed or ended in a place (the chat's "Ongoing call · Join now" bar). */
export type CallScopeUpdate = {
  scope: CallScope;
  scopeId: string;
  call: CallSummary | null;
};

/** moved: the same person joined from another device; this one's copy of the call is over. */
export type CallEndReason = 'ended' | 'cancelled' | 'no-answer' | 'declined' | 'moved';

export type CallSignal = {
  type: 'offer' | 'answer' | 'candidate';
  sdp?: string;
  candidate?: Record<string, unknown>;
  /** An offer from a brand-new connection: the receiver drops its old one first. */
  fresh?: boolean;
};

/** Socket events: client → server (each answered through the acknowledgement). */
export const CALL_REQUESTS = {
  start: 'call:start',
  join: 'call:join',
  decline: 'call:decline',
  leave: 'call:leave',
  signal: 'call:signal',
  media: 'call:media',
  active: 'call:active',
  activeList: 'call:active-list',
} as const;

/** Socket events: server → client. */
export const CALL_EVENTS = {
  incoming: 'call:incoming',
  ringStop: 'call:ring-stop',
  participantJoined: 'call:participant-joined',
  participantLeft: 'call:participant-left',
  declined: 'call:declined',
  media: 'call:media',
  signal: 'call:signal',
  ended: 'call:ended',
  scopeUpdate: 'call:scope-update',
  /** A call's history line was saved in its chat: refresh that chat. { scope, scopeId } */
  logged: 'call:logged',
} as const;

/** What the server sends with each `call:*` event. */
export type CallJoinedEvent = { callId: string; participant: CallParticipant; call: CallSummary };
export type CallLeftEvent = { callId: string; socketId: string; call: CallSummary };
export type CallMediaEvent = { callId: string; socketId: string; muted: boolean; cameraOff: boolean };
export type CallSignalEvent = { callId: string; fromSocketId: string; signal: CallSignal };
export type CallEndedEvent = { callId: string; reason: CallEndReason };
export type CallRingStopEvent = { callId: string; reason: string };
/** What `call:start` and `call:join` answer with. */
export type CallEntry = { call: CallSummary; peers: CallParticipant[] };

export const scopeKey = (scope: CallScope, scopeId: string) => `${scope}:${scopeId}`;

export type CallAck<T = object> = ({ ok: true } & T) | { ok: false; error: string };
