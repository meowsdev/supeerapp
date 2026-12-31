import { createContext, useCallback, useContext, useMemo } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/** How long the band takes to come back on its own (a tab opening, a list at the top). */
const SETTLE_MS = 180;

type ChromeValue = {
  /** 0 the band is open, 1 it is rolled away. Everything that hides reads this. */
  progress: SharedValue<number>;
  /** The band's own height, written once it has drawn. */
  height: SharedValue<number>;
};

const ChromeContext = createContext<ChromeValue | null>(null);

/**
 * Reading a long list hides what is not being read (owner, 2026-12-31).
 * Scrolling up rolls the band at the top of the tab — the search, the kind
 * tabs, the filter chips — away with the finger, and takes the tab bar down
 * with it; scrolling back down brings both in again, by as much as the finger
 * moved. Nothing jumps: the list only ever gains the space the band gives up.
 *
 * Three pieces, and a screen uses two of them:
 *
 *   <CollapsingChrome>…the band…</CollapsingChrome>
 *   <FlashList {...useChromeScroll()} … />
 *
 * `ChromeProvider` holds the one progress both sides read, so the band at the
 * top and the bar at the bottom can never disagree. It is mounted once, around
 * the tabs, which is also why `AppTabBar` can read it from outside the screen.
 */
export function ChromeProvider({ children }: { children: React.ReactNode }) {
  const progress = useSharedValue(0);
  const height = useSharedValue(0);
  const value = useMemo(() => ({ progress, height }), [progress, height]);

  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

function useChrome(): ChromeValue {
  const value = useContext(ChromeContext);
  if (!value) throw new Error('CollapsingChrome needs <ChromeProvider> above it');
  return value;
}

/** What the tab bar reads to take itself down with the band. */
export function useChromeProgress(): SharedValue<number> {
  return useChrome().progress;
}

/**
 * Spread onto the list or the ScrollView that scrolls under the band. The
 * finger moves the band directly — the distance scrolled is the distance it
 * rolls — so there is no threshold, nothing to wait for and nothing to undo.
 *
 * The handler is a plain one: `FlashList` is not an animated component, and a
 * worklet handler would quietly do nothing on it. It writes the shared value,
 * and the band and the bar move on the UI thread from there.
 */
export function useChromeScroll() {
  const { progress, height } = useChrome();
  const last = useSharedValue(0);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y;
      const step = y - last.get();
      last.set(y);

      // The top of a list always shows the band, however it got there.
      if (y <= 0) {
        progress.set(0);
        return;
      }

      const band = height.get();
      if (band <= 0) return;

      const next = progress.get() + step / band;
      progress.set(next < 0 ? 0 : next > 1 ? 1 : next);
    },
    [height, last, progress]
  );

  return { onScroll, scrollEventThrottle: 16 };
}

export type ChromeScroll = ReturnType<typeof useChromeScroll>;

/**
 * The band that rolls away: the tab's header and its filters, and nothing
 * else. It keeps its place in the column, so the list below simply grows into
 * the space instead of sliding under a floating bar.
 */
export function CollapsingChrome({ children }: { children: React.ReactNode }) {
  const { progress, height } = useChrome();

  /*
   * Arriving at a tab always finds its band open. Each tab keeps its own place
   * in its own list, so a band left rolled away on one of them is news about a
   * list nobody is looking at.
   */
  useFocusEffect(
    useCallback(() => {
      progress.set(withTiming(0, { duration: SETTLE_MS }));
    }, [progress])
  );

  const band = useAnimatedStyle(() =>
    height.get() <= 0 ? {} : { height: height.get() * (1 - progress.get()) }
  );

  // The content goes up as the band closes, so the search leaves first and the
  // chips last — the band empties from the top, the way it was read.
  const content = useAnimatedStyle(() => ({
    transform: [{ translateY: -height.get() * progress.get() }],
  }));

  return (
    <Animated.View style={band} className="overflow-hidden">
      <Animated.View
        style={content}
        onLayout={(event) => {
          const measured = event.nativeEvent.layout.height;
          // Only while it is open: a closing band measures itself smaller.
          if (measured > 0 && progress.get() === 0) height.set(measured);
        }}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
}
