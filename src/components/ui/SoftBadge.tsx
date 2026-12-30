import { View } from 'react-native';
import { AppText } from './AppText';
import { SoftTint } from './SoftTint';

type Props = {
  /** "Most Popular • 60 min": already built by the caller. */
  label: string;
  /** The airy brand tint instead of the quiet grey: for "Most Popular". */
  highlight?: boolean;
};

/** The small rounded label on a package card: what it is, in one line. */
export function SoftBadge({ label, highlight = false }: Props) {
  return (
    <View
      className={`self-start overflow-hidden rounded-full px-3 py-1.5 ${
        highlight ? 'bg-white' : 'bg-surface'
      }`}
    >
      {highlight ? <SoftTint className="rounded-full" /> : null}
      <AppText variant="caption" className="text-ink">
        {label}
      </AppText>
    </View>
  );
}
