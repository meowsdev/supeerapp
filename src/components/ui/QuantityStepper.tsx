import { HugeiconsIcon } from '@hugeicons/react-native';
import { MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { colors } from '@/theme';

type Props = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  /** Narrower, for a card that has a button beside it. */
  compact?: boolean;
};

/** − 1 + : the one way a quantity is changed, in the cart and on an option. */
export function QuantityStepper({ value, onChange, min = 1, max = 99, compact = false }: Props) {
  const step = (by: number) => {
    const next = Math.min(max, Math.max(min, value + by));
    if (next !== value) onChange(next);
  };

  const tap = compact ? 'size-7' : 'size-8';
  const shell = compact ? 'h-9 px-0.5' : 'h-10 px-1';
  const count = compact ? 'min-w-4' : 'min-w-6';

  return (
    <View className={`flex-row items-center rounded-full border border-line bg-white ${shell}`}>
      <Pressable
        onPress={() => step(-1)}
        hitSlop={6}
        disabled={value <= min}
        className={`${tap} items-center justify-center`}
      >
        <HugeiconsIcon
          icon={MinusSignIcon}
          size={14}
          color={value <= min ? colors.faint : colors.ink}
          strokeWidth={2.2}
        />
      </Pressable>

      <AppText variant="bodyStrong" className={`${count} text-center`}>
        {String(value)}
      </AppText>

      <Pressable
        onPress={() => step(1)}
        hitSlop={6}
        disabled={value >= max}
        className={`${tap} items-center justify-center`}
      >
        <HugeiconsIcon
          icon={PlusSignIcon}
          size={14}
          color={value >= max ? colors.faint : colors.ink}
          strokeWidth={2.2}
        />
      </Pressable>
    </View>
  );
}
