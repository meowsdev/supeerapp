import { HugeiconsIcon } from '@hugeicons/react-native';
import { PlayIcon } from '@hugeicons/core-free-icons';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/**
 * A video an admin linked. The web plays a YouTube one inside the drawer; on
 * a phone it opens in the browser, which is where a video belongs and where
 * YouTube's own app takes over.
 */
export function VideoLink({ url, label }: { url: string; label: string }) {
  const t = useT();
  return (
    <Pressable
      onPress={() => void WebBrowser.openBrowserAsync(url)}
      className="flex-row items-center gap-3 rounded-2xl border border-line bg-white p-3"
    >
      <View className="size-10 items-center justify-center rounded-full bg-surface">
        <HugeiconsIcon icon={PlayIcon} size={18} color={colors.brandRed} strokeWidth={2} />
      </View>
      <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
        {label || t('Watch the video')}
      </AppText>
    </Pressable>
  );
}
