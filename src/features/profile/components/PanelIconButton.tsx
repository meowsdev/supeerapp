import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Pressable } from 'react-native';
import { colors } from '@/theme';

/**
 * The one round icon button of every profile panel: the pencil that starts an
 * edit and the ✕ that leaves it on the photo, and the pencil that opens a
 * worker's services or areas at the end of their section's heading. One
 * button everywhere, so they are the same size and never jump
 * (master-web's `PanelIconButton`).
 */
export function PanelIconButton({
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
