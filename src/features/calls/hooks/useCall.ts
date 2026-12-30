import { useCallback, useEffect } from 'react';
import { getSocket } from '@/lib/socket';
import { useCallStore } from '@/store/useCallStore';
import { callEngine } from '../call-engine';
import { activeCallIn, activeCallList } from '../call-scopes';
import { CALL_EVENTS, scopeKey, type CallScope, type CallSummary, type CallTarget } from '../call.types';

/*
 * The one way a screen uses calls (docs/calls.md):
 *
 *   const { startCall } = useCall();
 *   <ChatComposer onCall={() => startCall({ scope: 'ORDER', scopeId: order.id })} … />
 *   <OngoingCallBar scope="ORDER" scopeId={order.id} />   // "Ongoing call · Join now" for whoever is not in it
 *
 * Ringing, answering, the call card and hanging up are handled once for the whole app by `useCallSignals` and
 * `<CallOverlay />` in `app/_layout.tsx`. `startCall` and `joinCall` give back the reason it did not work
 * (no microphone, chat closed, someone else took the call) instead of throwing, so a screen can show it.
 */
export function useCall() {
  const status = useCallStore((state) => state.status);
  const call = useCallStore((state) => state.call);

  const startCall = useCallback(async (target: CallTarget) => {
    try {
      await callEngine.start(target);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'The call could not be made';
    }
  }, []);

  const joinCall = useCallback(async (summary: Pick<CallSummary, 'id' | 'kind'>) => {
    try {
      await callEngine.join(summary);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'You could not join the call';
    }
  }, []);

  return {
    /** Call from a place (order chat → group, support thread → 1-to-1). Joins the call already running there. */
    startCall,
    /** Answer a ringing call, or join a running group call (also one missed earlier). */
    joinCall,
    declineCall: useCallback((callId: string) => callEngine.decline(callId), []),
    hangUp: useCallback(() => callEngine.hangUp(), []),
    toggleMute: useCallback(() => callEngine.toggleMute(), []),
    toggleCamera: useCallback(() => callEngine.toggleCamera(), []),
    /** true while this device is in (or calling out on, or reconnecting to) a call. */
    isInCall: status !== 'idle' && status !== 'ended',
    call,
    status,
  };
}

/**
 * The GROUP call running in one place right now (null: none), kept live by the socket. Asks the server once on
 * mount and again after every reconnect. A place where calls are not allowed simply never has one.
 */
export function useScopeCall(scope: CallScope, scopeId: string | null | undefined) {
  const key = scopeId ? scopeKey(scope, scopeId) : null;
  const call = useCallStore((state) => (key ? (state.scopeCalls[key] ?? null) : null));

  useEffect(() => {
    if (!scopeId) return;
    const socket = getSocket();
    const refresh = () => void activeCallIn({ scope, scopeId }).catch(() => undefined);
    if (socket.connected) refresh();
    socket.on('connect', refresh);
    return () => {
      socket.off('connect', refresh);
    };
  }, [scope, scopeId]);

  return call;
}

/** Mounted once for the signed-in person: listens for incoming calls and every call event on the socket. */
export function useCallSignals(
  userId: string | null | undefined,
  onLogged?: (scope: string, scopeId: string) => void
) {
  useEffect(() => {
    if (!userId) return;
    const socket = getSocket();
    const unbind = callEngine.bind(socket);

    // A call ended and its history line is in the chat now: that chat refreshes.
    const handleLogged = ({ scope, scopeId }: { scope: string; scopeId: string }) => {
      onLogged?.(scope, scopeId);
    };
    socket.on(CALL_EVENTS.logged, handleLogged);

    // The order calls running now, and again after every reconnect: calls may have started while we were away.
    const loadOrderCalls = () => void activeCallList('ORDER').catch(() => undefined);
    if (socket.connected) loadOrderCalls();
    socket.on('connect', loadOrderCalls);

    return () => {
      socket.off('connect', loadOrderCalls);
      socket.off(CALL_EVENTS.logged, handleLogged);
      unbind();
      // Signed out or switched person: leave any call of the session that just ended.
      callEngine.hangUp();
      useCallStore.setState({ incoming: [], scopeCalls: {} });
    };
  }, [userId, onLogged]);
}
