import { View } from 'react-native';
import { BrandGradient } from './Gradient';

type Props = {
  children: React.ReactNode;
  /** Pink → red instead of the yellow → green → blue frame. */
  warm?: boolean;
  /** Rounding for both the frame and what it wraps, e.g. 'rounded-xl'. */
  rounded?: string;
  /** What the middle is painted with, e.g. 'bg-white'. */
  fill?: string;
  className?: string;
};

/**
 * A 1px brand frame around anything: the gradient is the border, the inner
 * view paints over the middle. Every border in the app is 1px, this one too.
 */
export function GradientBorder({
  children,
  warm = false,
  rounded = 'rounded-xl',
  fill = 'bg-white',
  className = '',
}: Props) {
  return (
    <BrandGradient warm={warm} className={`p-px ${rounded} ${className}`}>
      <View className={`overflow-hidden ${rounded} ${fill}`}>{children}</View>
    </BrandGradient>
  );
}
