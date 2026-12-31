import { HugeiconsIcon } from '@hugeicons/react-native';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { Pressable } from 'react-native';
import { BrandGradient } from './Gradient';
import { useTabBarTop } from '@/components/layout/tab-bar-metrics';
import { colors } from '@/theme';

/** The air the owner asked for between the + and the tab bar (2026-12-31). */
const TAB_BAR_GAP = 40;

type Props = {
  onPress: () => void;
  /** Where it floats on a screen with no tab bar. Left out: clear of the bar. */
  bottom?: number;
};

/**
 * The round + that starts something. Pink → red, as on the web, where the +
 * that creates an order is the one warm button.
 *
 * On a tab screen it stands **40px above the tab bar** (owner, 2026-12-31):
 * it used to be given the list's bottom padding, which left it all but
 * touching the bar. It measures from where the bar really is, so a phone with
 * a tall gesture bar keeps the same 40px.
 */
export function Fab({ onPress, bottom }: Props) {
  const tabBarTop = useTabBarTop();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      // Android draws the shadow around the view's own box, so the box is
      // round too; otherwise a square shadow sits behind the round button.
      style={{
        position: 'absolute',
        right: 20,
        bottom: bottom ?? tabBarTop + TAB_BAR_GAP,
        borderRadius: 32,
        backgroundColor: colors.brandRed,
      }}
      className="shadow-lg"
    >
      <BrandGradient warm className="size-16 items-center justify-center rounded-full">
        <HugeiconsIcon icon={Add01Icon} size={30} color={colors.white} strokeWidth={2.4} />
      </BrandGradient>
    </Pressable>
  );
}
