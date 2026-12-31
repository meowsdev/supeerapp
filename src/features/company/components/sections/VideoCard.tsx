import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { PlayIcon } from '@hugeicons/core-free-icons';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Image } from 'expo-image';
import { AppText, Skeleton } from '@/components/ui';
import { videoPage, videoThumbnail } from '@/lib/video-url';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/**
 * One card plays at a time (master-web's `lib/single-playback`). Two videos in the same drawer with two
 * soundtracks is the bug this stops; the one that was playing goes back to its picture, which is also how
 * its player is torn down.
 */
let openCard: ((id: string | null) => void) | null = null;
let openId: string | null = null;

/**
 * A video an admin linked, played **inside the app** (owner, 2026-12-31).
 *
 * It used to open the phone's browser, which is where it stopped being our app: a tap left the showcase
 * and came back somewhere else. The card now shows the video's own picture with a play mark, and the tap
 * turns the card into the player — a YouTube embed, or the file itself for any other link
 * (`lib/video-url.ts` decides which).
 *
 * `WebView` rather than `expo-video`, because every link the admin has written is a YouTube page and a
 * player cannot be handed a page. A file link still plays: the same view is given an HTML5 `<video>`.
 */
export function VideoCard({ id, url, label }: { id: string; url: string; label: string }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  const thumbnail = videoThumbnail(url);

  // Leaving the card, or another one starting, puts this one back to its picture.
  useEffect(() => {
    if (!playing) return;
    openCard?.(null);
    openCard = (next) => setPlaying(next === id);
    openId = id;
    return () => {
      if (openId === id) {
        openCard = null;
        openId = null;
      }
    };
  }, [playing, id]);

  if (playing) {
    return (
      <View className="aspect-video w-full overflow-hidden rounded-2xl bg-ink">
        <WebView
          source={videoPage(url)}
          originWhitelist={['*']}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          renderLoading={() => (
            <View className="absolute inset-0 items-center justify-center bg-ink">
              <ActivityIndicator color={colors.white} />
            </View>
          )}
          style={{ backgroundColor: colors.ink }}
        />
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => setPlaying(true)}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${t('Watch the video')}`}
      className="aspect-video w-full overflow-hidden rounded-2xl bg-surface"
    >
      {/* No picture to show (not a YouTube link): the skeleton, never a tinted block behind the mark. */}
      {thumbnail ? (
        <Image source={thumbnail} style={{ width: '100%', height: '100%' }} contentFit="cover" />
      ) : (
        <Skeleton className="size-full" />
      )}

      <View className="absolute inset-0 items-center justify-center">
        <View className="size-14 items-center justify-center rounded-full bg-white/90">
          <HugeiconsIcon icon={PlayIcon} size={24} color={colors.brandRed} strokeWidth={2} />
        </View>
      </View>

      <View className="absolute inset-x-0 bottom-0 bg-ink/55 px-3 py-2">
        <AppText variant="label" numberOfLines={1} className="text-white">
          {label || t('Watch the video')}
        </AppText>
      </View>
    </Pressable>
  );
}
