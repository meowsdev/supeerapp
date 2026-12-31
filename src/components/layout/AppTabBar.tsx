import type { BottomTabBarProps } from "expo-router/tabs";
import { Pressable, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
} from "react-native-reanimated";
import { AppText, Gradient, UnreadBadge } from "@/components/ui";
import { useInboxThreads } from "@/features/inbox/hooks/useInbox";
import { TabIcon } from "@/features/navigation/TabIcon";
import { TABS, tabShows } from "@/features/navigation/tabs";
import { useT } from "@/lib/i18n";
import { useAuthStore } from "@/store/useAuthStore";
import { colors, gradients } from "@/theme";
import { useChromeProgress } from "./CollapsingChrome";
import { TAB_BAR_HEIGHT, TAB_BAR_LIFT } from "./tab-bar-metrics";

/** How far the scrim reaches above the bar before it has faded away to nothing. */
const SCRIM_RISE = 28;

/** Straight down: the canvas comes up from the bottom edge. */
const SCRIM_START = { x: 0, y: 0 };
const SCRIM_END = { x: 0, y: 1 };

/**
 * The floating tab bar: a solid white pill lifted off the bottom edge, with
 * the chosen tab wearing a flat `bg-canvas` (#EEF0F9) pill that fades in
 * behind it — the app's own background, lifted onto the white bar (owner's
 * screen, 2026-12-31). It is the third place a picked thing is not
 * `<SoftTint>`: the bar is already colourless, and a brand tint beside four
 * grey marks reads as decoration rather than as "you are here".
 *
 * The bar is opaque on purpose (owner, 2026-12-30): frosted glass let a
 * scrolling list show through and the labels could not be read. Which tabs
 * exist is tabs.ts, never this file.
 *
 * It goes down with the band at the top of the screen (`CollapsingChrome`,
 * owner 2026-12-31): reading a long list leaves the list alone on the screen,
 * and scrolling back brings the bar up again with the finger.
 */
export function AppTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const t = useT();
  // The Inbox's corner counts messages nobody has read; the news has its own bell on that tab's
  // header now (owner, 2026-12-31).
  const { unread } = useInboxThreads();
  const role = useAuthStore((state) => state.activeRole);
  const progress = useChromeProgress();

  const lift = Math.max(insets.bottom, TAB_BAR_LIFT);
  // Far enough that the bar and its shadow are off the screen, not clipped on it.
  const hide = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.get() * (TAB_BAR_HEIGHT + lift + 16) }],
    opacity: 1 - progress.get(),
  }));

  /* The scrim does not travel with the bar, it only goes out with it. */
  const fade = useAnimatedStyle(() => ({ opacity: 1 - progress.get() }));

  return (
    <>
      {/*
       * The screen fades into the canvas under the bar (owner, 2026-12-31): a
       * row reading sharply right up to the bar's edge looks cut off, and a
       * half-covered word is worse than a quiet one. It takes no touches, so
       * the list underneath still scrolls, and it leaves when the bar does.
       */}
      <Animated.View
        pointerEvents="none"
        style={[{ height: lift + TAB_BAR_HEIGHT + SCRIM_RISE }, fade]}
        className="absolute inset-x-0 bottom-0"
      >
        <Gradient
          colors={[...gradients.canvasFade]}
          start={SCRIM_START}
          end={SCRIM_END}
          className="flex-1"
        />
      </Animated.View>

      <Animated.View
        style={[{ bottom: lift }, hide]}
        className="absolute inset-x-4 h-[68px] overflow-hidden rounded-full border border-line bg-white shadow-lg"
      >
        {/*
         * 8px of air on all four sides (owner, 2026-12-31), so the picked tab's
         * pill is concentric with the bar: the bar's corner is 34 (half of 68),
         * the border and the padding take 9, and the pill — a stadium, so its
         * corner is half its own 50px height — comes out at exactly 25. The
         * tabs share the width evenly, which is what puts the first tab's pill
         * the same 8px from the left end as from the top.
         */}
        <View className="flex-1 flex-row items-stretch p-2">
          {state.routes.map((route, index) => {
            const tab = TABS.find((item) => item.name === route.name);
            if (!tab || !tabShows(tab, role)) return null;

            const focused = state.index === index;

            return (
              <Pressable
                key={route.key}
                onPress={() => navigateToTab(route.key)}
                className={`flex-1 items-center justify-center gap-0.5 rounded-full ${
                  tab.comingSoon ? "opacity-40" : ""
                }`}
              >
                {/* The pill fades in behind the chosen tab instead of appearing. */}
                {focused ? (
                  <Animated.View
                    entering={FadeIn.duration(180)}
                    exiting={FadeOut.duration(140)}
                    className="absolute inset-0 rounded-full bg-canvas"
                  />
                ) : null}

                <View>
                  <TabIcon
                    name={tab.icon}
                    size={23}
                    color={focused ? colors.ink : colors.muted}
                    filled={focused}
                  />
                  {tab.badge === "messages" ? (
                    <UnreadBadge count={unread} />
                  ) : null}
                </View>
                <AppText
                  variant="tab"
                  className={focused ? "text-ink" : "text-muted"}
                >
                  {t(tab.title)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </>
  );
}
