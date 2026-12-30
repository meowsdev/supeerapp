import { HugeiconsIcon } from '@hugeicons/react-native';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { Pressable } from 'react-native';
import { BrandGradient } from './Gradient';
import { colors } from '@/theme';

type Props = {
  onPress: () => void;
  /** How far above the bottom edge it floats, for a screen with a tab bar. */
  bottom?: number;
};

/**
 * The round + that starts something. Pink → red, as on the web, where the +
 * that creates an order is the one warm button.
 */
export function Fab({ onPress, bottom = 24 }: Props) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      // Android draws the shadow around the view's own box, so the box is
      // round too; otherwise a square shadow sits behind the round button.
      style={{
        position: 'absolute',
        right: 20,
        bottom,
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
