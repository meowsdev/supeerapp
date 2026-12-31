import { HugeiconsIcon } from '@hugeicons/react-native';
import { Notification01Icon } from '@hugeicons/core-free-icons';
import { colors } from '@/theme';

/**
 * The app's one notification mark (owner's screen, 2026-12-31): a **solid**
 * bell — the dome with its small clapper under it — never the outline, and
 * never the bell with the oval base (`Notification03Icon`) that used to sit
 * in the header.
 *
 * Every place that means "news" draws it from here, so the mark is the same
 * wherever it appears and there is one file to change if it ever moves.
 */
export function NotificationBell({
  size = 26,
  color = colors.ink,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <HugeiconsIcon
      icon={Notification01Icon}
      size={size}
      color={color}
      fill={color}
      strokeWidth={1.5}
    />
  );
}
