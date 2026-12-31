import { HugeiconsIcon } from '@hugeicons/react-native';
import { Wallet01Icon } from '@hugeicons/core-free-icons';
import Svg, { Path } from 'react-native-svg';
import { TAB_ART, type TabArtName } from './tab-icon-art';

/** Every tab's mark. `wallet` is the one the owner has not drawn yet. */
export type TabIconName = TabArtName | 'wallet';

type Props = {
  name: TabIconName;
  size: number;
  color: string;
  /** The tab being looked at: the solid drawing instead of the outline. */
  filled: boolean;
};

/**
 * One tab's mark, in the two states the owner drew (`assets/images/tab`,
 * 2026-12-31): the outline at rest, the solid one when that tab is open.
 * The colour is the bar's, never the file's.
 *
 * Wallet has no drawing of its own yet, so it keeps the library's — one place
 * to swap it the day the owner adds `wallet.svg` and `wallet-fill.svg`.
 */
export function TabIcon({ name, size, color, filled }: Props) {
  if (name === 'wallet') {
    return (
      <HugeiconsIcon
        icon={Wallet01Icon}
        size={size}
        color={color}
        strokeWidth={filled ? 2.2 : 1.7}
      />
    );
  }

  const art = TAB_ART[name];

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {filled
        ? art.filled.map((d) => <Path key={d} d={d} fill={color} />)
        : art.outline.map((d) => (
            <Path
              key={d}
              d={d}
              stroke={color}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
    </Svg>
  );
}
