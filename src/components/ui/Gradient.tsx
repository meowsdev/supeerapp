import { LinearGradient } from 'expo-linear-gradient';
import { styled } from 'nativewind';
import { gradients } from '@/theme';

/**
 * NativeWind only styles components it has been told about, and a gradient is
 * a third-party one: without this, every `className` on it is ignored and the
 * button comes out square. Registered once, here, for the whole app.
 */
export const Gradient = styled(LinearGradient);

type Props = {
  children?: React.ReactNode;
  /** Pink → red instead of the yellow → green → blue of an action. */
  warm?: boolean;
  className?: string;
};

/**
 * The brand's gradient, corner to corner: yellow top-left, blue bottom-right.
 * Every gradient in the app comes from here, so the angle and the stops are
 * written once.
 */
export function BrandGradient({ children, warm = false, className = '' }: Props) {
  return (
    <Gradient
      colors={warm ? [...gradients.warm] : [...gradients.primary]}
      start={gradients.start}
      end={gradients.end}
      className={className}
    >
      {children}
    </Gradient>
  );
}
