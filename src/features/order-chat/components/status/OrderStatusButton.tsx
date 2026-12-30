import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { StatusLook } from './order-status-moves';

/**
 * The order's state at the top of its chat, master-web's status box: a dot,
 * the word, and — when this person may move the order — the arrow that opens
 * the menu. With no move to make it is the same pill without the arrow, so
 * the header never offers something that does nothing.
 */
export function OrderStatusButton({
  look,
  canChange,
  onPress,
}: {
  look: StatusLook;
  canChange: boolean;
  onPress: () => void;
}) {
  const t = useT();

  const inside = (
    <>
      <View className={`size-2 rounded-full ${look.dot}`} />
      <AppText variant="label" numberOfLines={1}>
        {t(look.label)}
      </AppText>
      {canChange ? (
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} color={colors.ink} strokeWidth={2} />
      ) : null}
    </>
  );

  const shape = 'h-9 max-w-40 flex-row items-center gap-2 rounded-xl border border-chip bg-white px-3';

  if (!canChange) return <View className={shape}>{inside}</View>;

  return (
    <Pressable onPress={onPress} hitSlop={6} className={shape}>
      {inside}
    </Pressable>
  );
}
