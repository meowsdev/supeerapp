import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { AppText } from './AppText';

/*
 * The brand's loading mark, the same one master-web draws: the supeer heart in
 * two pieces. The pink piece lifts away and snaps back into the green one, and
 * the heart beats as they meet — the app connecting people.
 *
 * One 1.6s loop, transforms only, exactly master-web's keyframes (globals.css,
 * "Brand loader"). The web's soft shadow behind the pink piece is left out:
 * react-native-svg has no SVG filters, and the owner wanted no glow anyway.
 *
 * Use it where a whole area waits for its data (`LoadingState` puts a line
 * under it). A small wait inside a button keeps its own spinner, and anything
 * data-shaped — a list, a card — uses `Skeleton`.
 */

const LOOP_MS = 1600;
const BOX = 55;

/** The heart's beat: the web's `brand-loader-beat`, as fractions of the loop. */
const BEAT_AT = [0, 0.08, 0.18, 0.27, 0.4, 1];
const BEAT_SCALE = [1, 1.1, 0.98, 1.05, 1, 1];

/** The pink piece parting and joining: the web's `brand-loader-join`. */
const JOIN_AT = [0, 0.38, 0.62, 0.8, 0.96, 1];
const JOIN_AWAY = [0, 0, 1, 1, 0, 0];

/** 7% of the piece's own box, the web's translate, in viewBox units. */
const PIECE_SHIFT = { x: 2.2, y: -1.86 };

export function BrandLoader({ size = 48 }: { size?: number }) {
  const loop = useSharedValue(0);
  const unit = size / BOX;

  useEffect(() => {
    loop.value = 0;
    loop.value = withRepeat(
      withTiming(1, { duration: LOOP_MS, easing: Easing.linear }),
      -1,
      false
    );
  }, [loop]);

  const beat = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(loop.value, BEAT_AT, BEAT_SCALE) }],
  }));

  const join = useAnimatedStyle(() => {
    const away = interpolate(loop.value, JOIN_AT, JOIN_AWAY);
    return {
      transform: [
        { translateX: away * PIECE_SHIFT.x * unit },
        { translateY: away * PIECE_SHIFT.y * unit },
        { rotate: `${away * 7}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[{ width: size, height: size, transformOrigin: '50% 55%' }, beat]}
      accessibilityElementsHidden
    >
      {/* The green piece, and the whole heart's shape under it. */}
      <Svg width={size} height={size} viewBox={`0 0 ${BOX} ${BOX}`} fill="none">
        <Defs>
          <LinearGradient id="brandLoaderBase" x1="16.84" y1="14.06" x2="34.86" y2="37.35" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={colors.brandYellow} />
            <Stop offset="0.5" stopColor={colors.primary} />
            <Stop offset="1" stopColor={colors.brandBlue} />
          </LinearGradient>
        </Defs>

        <Path
          d="M24.8888 10.3388L27.0704 11.9706L19.8517 17.4751C17.8416 19.0079 17.6593 21.9673 19.4661 23.7351C20.834 25.0736 22.9401 25.3018 24.5629 24.2876L29.1743 21.4053C29.7863 21.023 30.5849 21.1395 31.062 21.6807L42.717 34.9037C40.7167 37.4398 38.1067 39.9813 34.7923 42.4345C31.5308 44.8486 29.9 46.0556 27.0708 46.0556C24.2417 46.0556 22.6109 44.8486 19.3495 42.4346L19.3493 42.4345C2.22541 29.7601 3.90525 14.7368 11.3291 10.183C16.9858 6.71319 21.923 8.11149 24.8888 10.3388Z"
          fill="url(#brandLoaderBase)"
        />
      </Svg>

      {/* The pink piece, on its own so it can move. */}
      <Animated.View
        style={[
          { position: 'absolute', inset: 0, transformOrigin: '49.5% 48.9%' },
          join,
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${BOX} ${BOX}`} fill="none">
          <Defs>
            <LinearGradient id="brandLoaderPiece" x1="27.07" y1="12.30" x2="42.89" y2="34.45" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.brandPink} />
              <Stop offset="1" stopColor={colors.brandRed} />
            </LinearGradient>
          </Defs>

          <Path
            d="M42.8117 10.183C48.7984 13.8554 51.0498 24.3365 42.7161 34.9037L31.0611 21.6807C30.584 21.1395 29.7853 21.023 29.1734 21.4054L24.562 24.2876C22.9392 25.3018 20.833 25.0736 19.4652 23.7351C17.6584 21.9673 17.8407 19.0079 19.8508 17.4751L27.0695 11.9706L29.2519 10.3388C32.2177 8.11149 37.1548 6.71319 42.8117 10.183Z"
            fill="url(#brandLoaderPiece)"
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

/** An area waiting for its data: the mark in the middle, with a line under it. */
export function LoadingState({ label, size = 44 }: { label?: string; size?: number }) {
  const t = useT();

  return (
    <View className="items-center justify-center gap-3 py-6" accessibilityRole="progressbar">
      <BrandLoader size={size} />
      {label ? (
        <AppText variant="caption" className="text-muted">
          {t(label)}
        </AppText>
      ) : null}
    </View>
  );
}
