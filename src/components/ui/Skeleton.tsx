import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

type Props = {
  /** A Tailwind size, e.g. 'h-20 w-full'. */
  className?: string;
  /** For a size that is computed, not a class. */
  style?: StyleProp<ViewStyle>;
};

/**
 * DB-driven UI shows this while it loads, never an old default picture or
 * placeholder wording.
 */
export function Skeleton({ className = 'h-4 w-full', style }: Props) {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, [opacity]);

  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View className={`rounded-lg bg-line ${className}`} style={[style, animated]} />;
}
