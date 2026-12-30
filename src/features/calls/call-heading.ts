import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore } from '@/store/useCallStore';
import { useCallClock } from './call-clock';
import type { CallSummary } from './call.types';

/**
 * Who the card names. A group call keeps the order's title. A 1-to-1 call
 * names **the other side**, never yourself: the person once they are in, else
 * whoever was called (`peer`), and on the ringing side the caller.
 */
export function useCallHeading(call: CallSummary) {
  const myId = useAuthStore((state) => state.user?.id);
  const other = useCallStore((state) => Object.values(state.peers)[0]);

  if (call.mode === 'GROUP') return { name: call.title, photo: null, seed: call.scopeId };
  if (other) return { name: other.name, photo: other.photo, seed: other.userId };
  if (call.caller.userId !== myId) {
    return { name: call.caller.name, photo: call.caller.photo, seed: call.caller.userId };
  }
  return { name: call.peer?.name ?? call.title, photo: call.peer?.photo ?? null, seed: call.scopeId };
}

/** The line under the name: ringing, connecting, reconnecting, or how long they have been talking. */
export function useCallStatusLine(call: CallSummary, peerName?: string) {
  const t = useT();
  const status = useCallStore((state) => state.status);
  const clock = useCallClock(call.startedAt);

  if (status === 'reconnecting') return t('Reconnecting...');
  if (status === 'connecting') return t('Connecting...');
  if (status === 'outgoing') {
    return call.mode === 'GROUP' ? t('Ringing...') : `${t('Calling')} ${peerName ?? t('Support')}...`;
  }
  return clock ?? t('Connecting...');
}
