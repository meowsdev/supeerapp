import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInRight, FadeOutRight, LinearTransition } from 'react-native-reanimated';
import { Avatar, MenuLogo, NotificationBell, SearchField, UnreadBadge } from '@/components/ui';
import { useNotificationUnread } from '@/features/notifications/hooks/useNotifications';
import { JoinNowButton } from './JoinNowButton';
import { CompanyDrawer } from '@/features/company/components/CompanyDrawer';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';

/** How long Join Now takes to step aside for the search field, and to come back. */
const SWAP_MS = 200;

type Props = {
  search: string;
  onSearch: (value: string) => void;
  /** What the search pill searches here, when it is not services. */
  placeholder?: string;
};

/**
 * The top of every tab: the menu mark, the search pill, and the one action on
 * the right — Join Now while they are a guest, their photo once they are in,
 * which is where the web's rail keeps the profile too.
 *
 * Four things once they are signed in: the bell sits between the search and
 * their photo, with its unread count (owner, 2026-12-31). A guest has no news
 * waiting, so they see Join Now there and no bell. The same header on
 * Services, Orders and Inbox alike.
 *
 * The band is 94px: the 70px search pill with 12px of air above and below it,
 * so it clears the status bar and sits the same 12px from the kind tabs under
 * it as every band below keeps from the next (owner, 2026-12-31). Its height
 * is fixed, like the other bands, so the list starts in the same place.
 *
 * The menu mark opens the company's profile as a drawer from the left edge
 * (owner, 2026-12-31), the web's own sidebar: who we are, how to reach us,
 * our numbers, why us, how it works, what clients say and the written pages.
 *
 * **Typing in the search hides Join Now** (owner, 2026-12-31): it slides out to
 * the right as the pill grows into the space it leaves, and slides back when
 * the field is let go. A signed-in person's photo stays put — it is how they
 * reach their profile, not an offer.
 */
export function BrandHeader({
  search,
  onSearch,
  placeholder = 'Search services',
}: Props) {
  const t = useT();
  const user = useAuthStore((state) => state.user);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  /*
   * Join Now only animates once the field has been touched. `entering` would
   * otherwise run when the screen first draws, and the app does not animate
   * things into place.
   */
  const [hasSearched, setHasSearched] = useState(false);

  const onSearchFocus = (focused: boolean) => {
    setSearching(focused);
    setHasSearched(true);
  };

  return (
    <View className="h-[94px] flex-row items-center gap-6 px-5">
      <Pressable
        onPress={() => setCompanyOpen(true)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={t('Company info')}
      >
        <MenuLogo size={32} />
      </Pressable>

      <Animated.View layout={LinearTransition.duration(SWAP_MS)} className="flex-1">
        <SearchField
          value={search}
          onChange={onSearch}
          placeholder={placeholder}
          onFocusChange={onSearchFocus}
        />
      </Animated.View>

      {user && !searching ? <NewsBell /> : null}

      {user ? (
        <Pressable onPress={() => router.push('/profile')} hitSlop={8}>
          <Avatar name={user.name ?? '?'} photoUrl={user.profilePhoto} seed={user.id} size={44} />
        </Pressable>
      ) : searching ? null : (
        <Animated.View
          entering={hasSearched ? FadeInRight.duration(SWAP_MS) : undefined}
          exiting={FadeOutRight.duration(SWAP_MS)}
        >
          <JoinNowButton />
        </Animated.View>
      )}

      <CompanyDrawer open={companyOpen} onClose={() => setCompanyOpen(false)} />
    </View>
  );
}

/** The bell and how much news is waiting behind it. */
function NewsBell() {
  const t = useT();
  const unread = useNotificationUnread();

  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('Notifications')}
    >
      <NotificationBell />
      <UnreadBadge count={unread} />
    </Pressable>
  );
}
