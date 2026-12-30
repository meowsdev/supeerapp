import { HugeiconsIcon } from '@hugeicons/react-native';
import { StarIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { colors } from '@/theme';

type Props = {
  /** 0–5; rounded to the nearest whole star. */
  rating: number;
  size?: number;
};

/** Five stars, the given ones filled: how a rating is shown wherever it is read, not typed. */
export function StarRow({ rating, size = 14 }: Props) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));

  return (
    <View className="flex-row items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <HugeiconsIcon
          key={star}
          icon={StarIcon}
          size={size}
          color={star <= filled ? colors.star : colors.faint}
          fill={star <= filled ? colors.star : colors.faint}
        />
      ))}
    </View>
  );
}
