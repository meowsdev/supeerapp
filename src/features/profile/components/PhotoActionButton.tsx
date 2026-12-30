import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Pressable } from 'react-native';
import { colors } from '@/theme';

/**
 * The one round button a profile panel pins to the photo: the pencil that
 * starts the edit, and the ✕ that leaves it. Both are the same button, so
 * they sit in exactly the same spot and never jump.
 */
export function PhotoActionButton({
  icon,
  onPress,
  label,
}: {
  icon: IconSvgElement;
  onPress: () => void;
  /** Read out by a screen reader; the button itself is only an icon. */
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="size-9 items-center justify-center rounded-full border border-line bg-white"
    >
      <HugeiconsIcon icon={icon} size={17} color={colors.ink} strokeWidth={2} />
    </Pressable>
  );
}
