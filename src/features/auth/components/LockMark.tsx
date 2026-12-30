import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors } from '@/theme';

/**
 * The padlock at the top of the sign-in sheet: a grey shackle behind a warm
 * ring with a keyhole. Drawn here rather than shipped as a picture, so it
 * stays sharp at any size and follows the brand colours.
 */
export function LockMark({ size = 104 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 104 104" fill="none">
      <Defs>
        <LinearGradient id="lockRing" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.brandPink} />
          <Stop offset="1" stopColor={colors.brandRed} />
        </LinearGradient>
      </Defs>

      {/* The shackle, behind the body. */}
      <Path
        d="M33 52V31a19 19 0 0 1 38 0v21"
        stroke="#7A8290"
        strokeWidth={11}
        strokeLinecap="round"
      />

      <Circle cx={52} cy={64} r={27} fill="#FFFFFF" />
      <Circle cx={52} cy={64} r={27} stroke="url(#lockRing)" strokeWidth={5} />

      {/* The keyhole: a hole with a tapered stem under it. */}
      <Circle cx={52} cy={59} r={7} fill={colors.ink} />
      <Path d="M48.5 63h7l2 12h-11z" fill={colors.ink} />
    </Svg>
  );
}
