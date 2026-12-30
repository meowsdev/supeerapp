import { useCallStore } from '@/store/useCallStore';
import { callRequest } from './call-socket';
import {
  CALL_REQUESTS,
  scopeKey,
  type CallScope,
  type CallScopeUpdate,
  type CallSummary,
  type CallTarget,
} from './call.types';

/**
 * Which calls are running where — not the call this device is in. It is what
 * the chat's "Ongoing call · Join now" bar reads, and what tells an order card
 * that a call is going on inside it. The server keeps it up to date by itself
 * with `call:scope-update`; the two asks below are for mount and reconnect.
 */

/** The server's clock, so every device shows the same call time whatever its own clock says. */
function noteClock(call: CallSummary) {
  const serverNow = Date.parse(call.serverNow);
  if (Number.isFinite(serverNow)) useCallStore.setState({ clockSkew: serverNow - Date.now() });
}

export function applyScopeUpdate({ scope, scopeId, call }: CallScopeUpdate) {
  if (call) noteClock(call);
  useCallStore.setState((state) => {
    const scopeCalls = { ...state.scopeCalls };
    if (call) scopeCalls[scopeKey(scope, scopeId)] = call;
    else delete scopeCalls[scopeKey(scope, scopeId)];
    return { scopeCalls };
  });
}

/** The GROUP call running in one place, or null. */
export async function activeCallIn(target: Pick<CallTarget, 'scope' | 'scopeId'>) {
  const result = await callRequest<{ call: CallSummary | null }>(CALL_REQUESTS.active, target);
  applyScopeUpdate({ scope: target.scope, scopeId: target.scopeId, call: result.call });
  return result.call;
}

/** Every running call of a scope this person may see, put in place of what was known for that scope. */
export async function activeCallList(scope: CallScope) {
  const result = await callRequest<{ calls: CallSummary[] }>(CALL_REQUESTS.activeList, { scope });
  const calls = Array.isArray(result.calls) ? result.calls : [];
  if (calls[0]) noteClock(calls[0]);
  useCallStore.setState((state) => {
    const scopeCalls = Object.fromEntries(
      Object.entries(state.scopeCalls).filter(([, call]) => call.scope !== scope)
    );
    for (const call of calls) scopeCalls[scopeKey(call.scope, call.scopeId)] = call;
    return { scopeCalls };
  });
  return calls;
}
