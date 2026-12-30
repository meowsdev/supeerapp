import { HugeiconsIcon } from '@hugeicons/react-native';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { AppText, SoftTint, UnreadBadge } from '@/components/ui';
import { useNotificationUnread } from '@/features/notifications/hooks/useNotifications';
import { TABS, tabShows } from '@/features/navigation/tabs';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme';

/** What a screen must leave free at the bottom so the bar covers nothing. */
export const TAB_BAR_SPACE = 96;

/**
 * The floating tab bar: a solid white pill lifted off the bottom edge, the
 * chosen tab wearing a soft brand pill that fades in behind it. It is opaque
 * on purpose (owner, 2026-12-30): frosted glass let a scrolling list show
 * through and the labels could not be read. Which tabs exist is tabs.ts,
 * never this file.
 */
export function AppTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const t = useT();
  const unreadCount = useNotificationUnread();
  const role = useAuthStore((state) => state.activeRole);

  return (
    <View
      style={{ bottom: Math.max(insets.bottom, 12) }}
      className="absolute inset-x-4 h-[68px] overflow-hidden rounded-full border border-line bg-white shadow-lg"
    >
      <View className="flex-1 flex-row items-center justify-around">
        {state.routes.map((route, index) => {
          const tab = TABS.find((item) => item.name === route.name);
          if (!tab || !tabShows(tab, role)) return null;

          const focused = state.index === index;

          return (
            <Pressable
              key={route.key}
              onPress={() => navigateToTab(route.key)}
              className={`items-center justify-center gap-0.5 rounded-full px-5 py-2 ${
                tab.comingSoon ? 'opacity-40' : ''
              }`}
            >
              {/* The pill fades in behind the chosen tab instead of appearing. */}
              {focused ? (
                <Animated.View
                  entering={FadeIn.duration(180)}
                  exiting={FadeOut.duration(140)}
                  className="absolute inset-0 overflow-hidden rounded-full bg-white"
                >
                  <SoftTint className="rounded-full" />
                </Animated.View>
              ) : null}

              <View>
                <HugeiconsIcon
                  icon={tab.icon}
                  size={23}
                  color={focused ? colors.ink : colors.muted}
                  strokeWidth={focused ? 2.2 : 1.7}
                />
                {tab.badge === 'notifications' ? <UnreadBadge count={unreadCount} /> : null}
              </View>
              <AppText variant="caption" className={focused ? 'text-ink' : 'text-muted'}>
                {t(tab.title)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
