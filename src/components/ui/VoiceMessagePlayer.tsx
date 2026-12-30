import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Pressable, View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { PauseIcon, PlayIcon } from '@hugeicons/core-free-icons';
import { AppText } from './AppText';
import { formatVoiceTime, readVoiceUrl } from '@/lib/voice-message';
import { colors } from '@/theme';

/**
 * One voice message, played where it sits: the order chat and the Support
 * chat share this one player. How long it is rides in the link ("?d=12"),
 * because a recorder cannot always read its own length — `lib/voice-message.ts`,
 * the same rule as on the web.
 */
export function VoiceMessagePlayer({ fileUrl, isMine }: { fileUrl: string; isMine: boolean }) {
  const { src, seconds } = readVoiceUrl(fileUrl);
  const player = useAudioPlayer(src);
  const status = useAudioPlayerStatus(player);

  const played = status.currentTime || 0;
  const total = seconds || status.duration || 0;

  return (
    <View className="min-w-[180px] flex-row items-center gap-2.5">
      <Pressable
        onPress={() => {
          if (status.playing) player.pause();
          else {
            if (status.didJustFinish) player.seekTo(0);
            player.play();
          }
        }}
        hitSlop={8}
        className="size-9 items-center justify-center rounded-full bg-primary"
      >
        <HugeiconsIcon
          icon={status.playing ? PauseIcon : PlayIcon}
          size={18}
          color={colors.white}
          strokeWidth={2}
        />
      </Pressable>

      <View className="min-w-0 flex-1 gap-1">
        <View className="h-1 overflow-hidden rounded-full bg-line">
          <View
            className="h-1 rounded-full bg-primary"
            style={{ width: `${total ? Math.min(100, (played / total) * 100) : 0}%` }}
          />
        </View>
        <AppText variant="caption" className={isMine ? 'text-faint' : 'text-muted'}>
          {formatVoiceTime(status.playing || played > 0 ? played : total)}
        </AppText>
      </View>
    </View>
  );
}
