import { View } from 'react-native';
import { AppText } from './AppText';
import { formatAmount } from '@/lib/format';

type Props = {
  amount: number | string;
  /** The price before a discount; struck out beside the new one. */
  original?: number | string | null;
  /** Say "Starts from" before it, for a package whose options differ. */
  prefix?: string;
};

/** A price, everywhere the same: the amount, and what it was crossed out. */
export function Price({ amount, original, prefix }: Props) {
  const now = Number(amount);
  const was = original === null || original === undefined ? null : Number(original);
  const discounted = was !== null && was > now;

  return (
    <View className="flex-row items-baseline gap-1.5">
      {prefix ? <AppText variant="caption">{prefix}</AppText> : null}
      <AppText variant="price">{formatAmount(now)}</AppText>
      {discounted ? (
        <AppText variant="caption" className="line-through">
          {formatAmount(was)}
        </AppText>
      ) : null}
    </View>
  );
}
