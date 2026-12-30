import { Pressable, View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { CallIcon } from '@hugeicons/core-free-icons';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useCallStore } from '@/store/useCallStore';
import { useCallClock } from '../call-clock';
import { useCall, useScopeCall } from '../hooks/useCall';
import type { CallScope } from '../call.types';

/**
 * "Ongoing call · Join now" at the top of a chat (docs/calls.md): a group call
 * is running in this order and this person is not in it — they missed the ring,
 * declined, or hung up and want back in. It appears and goes away live.
 */
export function OngoingCallBar({ scope, scopeId }: { scope: CallScope; scopeId: string }) {
  const t = useT();
  const call = useScopeCall(scope, scopeId);
  const myCallId = useCallStore((state) =>
    state.status === 'idle' || state.status === 'ended' ? null : (state.call?.id ?? null)
  );
  const { joinCall } = useCall();
  const clock = useCallClock(call?.startedAt);

  if (!call || call.participants.length === 0 || myCallId === call.id) return null;

  const names = [...new Set(call.participants.map((person) => person.name))];

  return (
    <View className="flex-row items-center gap-3 border-b border-line bg-secondary/40 px-4 py-2">
      <View className="size-8 items-center justify-center rounded-full bg-primary">
        <HugeiconsIcon icon={CallIcon} size={16} color={colors.white} strokeWidth={2} />
      </View>

      <View className="min-w-0 flex-1">
        <AppText variant="bodyStrong">
          {call.kind === 'VIDEO' ? t('Video call in progress') : t('Call in progress')}
          {clock ? ` · ${clock}` : ` · ${t('Ringing')}`}
        </AppText>
        <AppText variant="caption" className="text-muted" numberOfLines={1}>
          {names.join(', ')}
        </AppText>
      </View>

      <Pressable onPress={() => void joinCall(call)} className="h-10 justify-center rounded-xl bg-primary px-5">
        <AppText variant="bodyStrong" className="text-white">
          {t('Join now')}
        </AppText>
      </Pressable>
    </View>
  );
}
