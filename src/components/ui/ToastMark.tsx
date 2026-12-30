import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/theme/colors';
import type { ToastKind } from '@/store/useToastStore';

/**
 * The status mark inside a popup message: an 18px solid disc with a white mark
 * cut out of it. Drawn here rather than taken from Hugeicons — master-web's own
 * exception (owner, 2026-12-19), the same four shapes, so the two look alike.
 *
 * The colour is said once, by this disc: the panel around it is never tinted.
 */
const TONE: Record<Exclude<ToastKind, 'default'>, string> = {
  success: colors.primary,
  error: colors.danger,
  warning: colors.warning,
  info: colors.brandBlue,
};

const STROKE = {
  stroke: colors.white,
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function ToastMark({ kind }: { kind: ToastKind }) {
  if (kind === 'default') return null;
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Circle cx={9} cy={9} r={9} fill={TONE[kind]} />
      {kind === 'success' && <Path d="M5.3 9.2 7.7 11.6l5-5.2" {...STROKE} />}
      {kind === 'error' && <Path d="M6.2 6.2l5.6 5.6M11.8 6.2l-5.6 5.6" {...STROKE} />}
      {kind === 'warning' && (
        <>
          <Path d="M9 4.6v5" {...STROKE} />
          <Circle cx={9} cy={12.7} r={0.95} fill={colors.white} />
        </>
      )}
      {kind === 'info' && (
        <>
          <Circle cx={9} cy={5.3} r={0.95} fill={colors.white} />
          <Path d="M9 8.4v5" {...STROKE} />
        </>
      )}
    </Svg>
  );
}
