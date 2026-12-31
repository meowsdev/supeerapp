import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowLeft02Icon, CallIcon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Avatar, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/**
 * The top of a thread with one partner (owner's screen, 2026-12-31): back, their photo and name — which
 * opens their profile — and the call on the right. Nothing is known about them yet: a skeleton, never a
 * stand-in name.
 */
export function DirectChatHeader({
  who,
  onOpenProfile,
  onCall,
  calling,
}: {
  who?: { id: string; name: string; photoUrl: string | null };
  onOpenProfile: () => void;
  onCall: () => void;
  calling: boolean;
}) {
  const t = useT();

  return (
    <View className="h-16 flex-row items-center gap-2.5 bg-white px-3">
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/inbox'))}
        hitSlop={12}
        className="size-10 items-center justify-center"
      >
        <HugeiconsIcon icon={ArrowLeft02Icon} size={24} color={colors.ink} strokeWidth={2} />
      </Pressable>

      {who ? (
        <Pressable
          onPress={onOpenProfile}
          className="min-w-0 flex-1 flex-row items-center gap-2.5"
        >
          <Avatar name={who.name} photoUrl={who.photoUrl} seed={who.id} size={40} />
          <AppText variant="bodyStrong" numberOfLines={1} className="min-w-0 flex-1">
            {who.name}
          </AppText>
        </Pressable>
      ) : (
        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-3.5 w-32 rounded" />
        </View>
      )}

      <Pressable
        onPress={onCall}
        disabled={calling}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t('Call')}
        className="size-11 items-center justify-center rounded-full bg-ink"
      >
        <HugeiconsIcon
          icon={CallIcon}
          size={20}
          color={calling ? colors.faint : colors.white}
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}
