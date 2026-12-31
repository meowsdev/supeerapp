import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The floating bar's own height. */
export const TAB_BAR_HEIGHT = 68;

/** The least it floats off the bottom edge, on a phone with no gesture bar. */
export const TAB_BAR_LIFT = 12;

/** What a scrolling screen must leave free at the bottom so the bar covers nothing. */
export const TAB_BAR_SPACE = 96;

/**
 * How high the top of the tab bar sits on this phone — the bar's height plus
 * whatever the phone's own gesture bar takes.
 *
 * Anything that has to stand clear of the bar measures from here, never from
 * `TAB_BAR_SPACE`: that one is a list's bottom padding, and a phone with a
 * tall gesture bar pushes the bar up past it.
 */
export function useTabBarTop(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, TAB_BAR_LIFT) + TAB_BAR_HEIGHT;
}
