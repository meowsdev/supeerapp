import { HugeiconsIcon } from '@hugeicons/react-native';
import { Notification03Icon } from '@hugeicons/core-free-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Avatar, Button, SearchField, UnreadBadge } from '@/components/ui';
import { useNotificationUnread } from '@/features/notifications/hooks/useNotifications';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme';

const HEART = require('@/assets/images/brand-heart.png');

type Props = {
  search: string;
  onSearch: (value: string) => void;
  /** The bell beside the photo, on the screens that have one (the orders list). */
  bell?: boolean;
  /** What the search pill searches here, when it is not services. */
  placeholder?: string;
};

/**
 * The top of the services screen: the brand heart, the search pill, and the
 * one action on the right — Join Now while they are a guest, their photo once
 * they are in, which is where the web's rail keeps the profile too.
 */
export function BrandHeader({
  search,
  onSearch,
  bell = false,
  placeholder = 'Search services...',
}: Props) {
  const t = useT();
  const user = useAuthStore((state) => state.user);
  const unreadCount = useNotificationUnread();

  return (
    <View className="h-[72px] flex-row items-center gap-3 px-5">
      <Image source={HEART} style={{ width: 32, height: 32 }} contentFit="contain" />

      <SearchField value={search} onChange={onSearch} placeholder={placeholder} />

      {bell ? (
        <Pressable onPress={() => router.push('/(tabs)/inbox')} hitSlop={8} className="px-0.5">
          <HugeiconsIcon
            icon={Notification03Icon}
            size={26}
            color={colors.ink}
            strokeWidth={1.8}
          />
          <UnreadBadge count={unreadCount} />
        </Pressable>
      ) : null}

      {user ? (
        <Pressable onPress={() => router.push('/profile')} hitSlop={8}>
          <Avatar name={user.name ?? '?'} photoUrl={user.profilePhoto} seed={user.id} size={44} />
        </Pressable>
      ) : (
        <Button
          label={t('Join Now')}
          variant="primary"
          size="sm"
          pill
          fullWidth={false}
          onPress={() => router.push('/(auth)/login')}
        />
      )}
    </View>
  );
}
