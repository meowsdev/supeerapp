import { HugeiconsIcon } from '@hugeicons/react-native';
import type { IconSvgElement } from '@hugeicons/react-native';
import { View } from 'react-native';

/**
 * One line of an order-chat card: an icon and the text beside it. Every card
 * on the timeline is built from these, as on the web.
 */
export function CardLine({
  icon,
  color,
  children,
}: {
  icon: IconSvgElement;
  /** The icon's colour; the text's class comes from the card. */
  color: string;
  children: React.ReactNode;
}) {
  return (
    <View className="flex-row items-start gap-2.5">
      <HugeiconsIcon icon={icon} size={18} color={color} strokeWidth={1.8} />
      <View className="min-w-0 flex-1">{children}</View>
    </View>
  );
}
