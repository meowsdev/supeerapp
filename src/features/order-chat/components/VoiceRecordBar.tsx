import { HugeiconsIcon } from '@hugeicons/react-native';
import { Delete02Icon, SentIcon } from '@hugeicons/core-free-icons';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatVoiceTime } from '@/lib/voice-message';
import { colors } from '@/theme';

/**
 * The message box while a voice message is being recorded or sent: the bin
 * throws it away, the red dot and the count say it is listening, and send
 * hands it over — WhatsApp's own three, and master-web's.
 */
export function VoiceRecordBar({
  recording,
  seconds,
  onCancel,
  onSend,
}: {
  /** False while the finished recording is on its way to the server. */
  recording: boolean;
  seconds: number;
  onCancel: () => void;
  onSend: () => void;
}) {
  const t = useT();

  return (
    <View className="h-12 min-w-0 flex-1 flex-row items-center gap-2.5 rounded-full bg-white px-3">
      <Pressable onPress={onCancel} disabled={!recording} hitSlop={8}>
        <HugeiconsIcon
          icon={Delete02Icon}
          size={20}
          color={recording ? colors.danger : colors.faint}
          strokeWidth={2}
        />
      </Pressable>

      <View className="min-w-0 flex-1 flex-row items-center gap-2">
        {recording ? (
          <>
            <View className="size-2.5 rounded-full bg-danger" />
            <AppText variant="bodyStrong">{formatVoiceTime(seconds)}</AppText>
          </>
        ) : (
          <AppText variant="caption" numberOfLines={1}>
            {t('Sending the voice message...')}
          </AppText>
        )}
      </View>

      {recording ? (
        <Pressable
          onPress={onSend}
          hitSlop={8}
          className="size-9 items-center justify-center rounded-full bg-primary"
        >
          <HugeiconsIcon icon={SentIcon} size={18} color={colors.white} strokeWidth={2} />
        </Pressable>
      ) : (
        <ActivityIndicator size="small" color={colors.primary} />
      )}
    </View>
  );
}
