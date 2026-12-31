import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { BrandGradient } from './Gradient';
import { GradientBorder } from './GradientBorder';
import { colors } from '@/theme';

export type ButtonVariant =
  | 'primary'
  | 'outline'
  | 'outlineWarm'
  | 'warm'
  | 'ink'
  | 'ghost'
  /** Refusing something: white, a 1px danger border, danger words. Never filled red. */
  | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm' | 'xs';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  /** A pill instead of the standard rounded corner. */
  pill?: boolean;
  /** Drawn before the label, in the label's own colour. */
  icon?: IconSvgElement;
  /** Drawn after the label: the → that says this button moves them on. */
  trailingIcon?: IconSvgElement;
  className?: string;
};

const SIZES: Record<ButtonSize, string> = {
  /** The one action a whole screen is waiting on. */
  lg: 'h-14 px-6',
  md: 'h-12 px-5',
  sm: 'h-11 px-5',
  /** The small action inside a card, where a full-size button would not fit. */
  xs: 'h-10 px-3',
};

/** Every button in the app. A new look is a variant here, never a one-off style. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = true,
  pill = false,
  icon,
  trailingIcon,
  className = '',
}: Props) {
  const isDisabled = disabled || loading;
  const outlined = variant === 'outline' || variant === 'outlineWarm';
  const quiet = outlined || variant === 'ghost' || variant === 'danger';
  /** The warm outline belongs to Tap to Schedule, so its mark is the warm red. */
  const markColor =
    variant === 'outlineWarm'
      ? colors.brandRed
      : variant === 'danger'
        ? colors.danger
        : quiet
          ? colors.ink
          : colors.white;
  const rounded = pill ? 'rounded-full' : 'rounded-xl';
  const body = `${SIZES[size]} items-center justify-center`;

  /*
   * Loading hides the label but keeps it laid out, with the spinner over it:
   * swapping it out shrinks a button that is not full width to a square, and
   * the row it sits in jumps at the very moment it is being tapped.
   */
  const content = (
    <View className={`${body} flex-row gap-2`}>
      <View className={`flex-row items-center gap-2 ${loading ? 'opacity-0' : ''}`}>
        {icon ? (
          <HugeiconsIcon
            icon={icon}
            size={size === 'xs' ? 15 : 17}
            color={markColor}
            strokeWidth={1.9}
          />
        ) : null}
        <AppText
          variant={size === 'xs' ? 'label' : 'bodyStrong'}
          numberOfLines={1}
          className={variant === 'danger' ? 'text-danger' : quiet ? 'text-ink' : 'text-white'}
        >
          {label}
        </AppText>
        {trailingIcon ? (
          <HugeiconsIcon
            icon={trailingIcon}
            size={size === 'xs' ? 15 : 19}
            color={markColor}
            strokeWidth={1.9}
          />
        ) : null}
      </View>

      {loading ? (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator size="small" color={markColor} />
        </View>
      ) : null}
    </View>
  );

  const shell = `${fullWidth ? 'self-stretch' : 'self-start'} ${
    isDisabled ? 'opacity-50' : ''
  } ${className}`;

  return (
    <Pressable onPress={onPress} disabled={isDisabled} className={shell}>
      {outlined ? (
        <GradientBorder warm={variant === 'outlineWarm'} rounded={rounded}>
          {content}
        </GradientBorder>
      ) : variant === 'ghost' ? (
        content
      ) : variant === 'danger' ? (
        <View className={`${rounded} hairline border-danger bg-white`}>{content}</View>
      ) : variant === 'ink' ? (
        <View className={`${rounded} bg-ink`}>{content}</View>
      ) : (
        <BrandGradient warm={variant === 'warm'} className={rounded}>
          {content}
        </BrandGradient>
      )}
    </Pressable>
  );
}
