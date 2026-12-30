import { useEffect } from 'react';
import { Pressable, Vibration, View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { CallEnd01Icon, CallIcon, Video01Icon } from '@hugeicons/core-free-icons';
import { AppText, Avatar } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useCall } from '../hooks/useCall';
import type { CallSummary } from '../call.types';

/** The phone buzzes while a call rings, in the pattern people know. */
function useRingBuzz(ringing: boolean) {
  useEffect(() => {
    if (!ringing) return;
    Vibration.vibrate([0, 600, 1000], true);
    return () => Vibration.cancel();
  }, [ringing]);
}

/** Someone is calling: who, from where, and the two buttons. */
export function IncomingCallCard({ call, buzz }: { call: CallSummary; buzz: boolean }) {
  const t = useT();
  const { joinCall, declineCall } = useCall();
  useRingBuzz(buzz);

  const what = call.kind === 'VIDEO' ? t('Video call') : t('Audio call');
  const where = call.mode === 'GROUP' ? `${t('Group')} · ${call.title}` : call.title;

  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
      <Avatar name={call.caller.name} photoUrl={call.caller.photo} seed={call.caller.userId} size={44} />
      <View className="min-w-0 flex-1">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {call.caller.name}
        </AppText>
        <AppText variant="caption" className="text-muted" numberOfLines={1}>
          {what} · {where}
        </AppText>
      </View>

      <Pressable
        onPress={() => declineCall(call.id)}
        hitSlop={6}
        className="size-10 items-center justify-center rounded-full bg-danger"
      >
        <HugeiconsIcon icon={CallEnd01Icon} size={18} color={colors.white} strokeWidth={2} />
      </Pressable>
      <Pressable
        onPress={() => void joinCall(call)}
        hitSlop={6}
        className="size-10 items-center justify-center rounded-full bg-primary"
      >
        <HugeiconsIcon
          icon={call.kind === 'VIDEO' ? Video01Icon : CallIcon}
          size={18}
          color={colors.white}
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}
