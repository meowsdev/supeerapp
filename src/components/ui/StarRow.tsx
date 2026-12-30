import { HugeiconsIcon } from '@hugeicons/react-native';
import { StarIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { colors } from '@/theme';

type Props = {
  /** 0–5; rounded to the nearest whole star. */
  rating: number;
  size?: number;
  /** Given: the stars can be tapped, which is how a rating is given. */
  onChange?: (rating: number) => void;
};

/**
 * Five stars, the given ones filled. One component for both jobs: read-only
 * wherever a rating is shown, and tappable wherever one is being given.
 */
export function StarRow({ rating, size = 14, onChange }: Props) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));

  return (
    <View className="flex-row items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const mark = (
          <HugeiconsIcon
            icon={StarIcon}
            size={size}
            color={star <= filled ? colors.star : colors.faint}
            fill={star <= filled ? colors.star : colors.faint}
          />
        );

        return onChange ? (
          <Pressable key={star} hitSlop={6} onPress={() => onChange(star)} className="p-0.5">
            {mark}
          </Pressable>
        ) : (
          <View key={star}>{mark}</View>
        );
      })}
    </View>
  );
}
