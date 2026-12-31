import { View } from 'react-native';
import { AppText } from './AppText';
import { useT } from '@/lib/i18n';

type Props = {
  label: string;
  value: string;
  /** The quiet line under the figure: what it is counted from. */
  hint?: string;
  /** 'danger' is for a figure that needs doing something about — a due. */
  tone?: 'normal' | 'danger';
  /** The profile's three figures sit centred; a grid of them reads left. */
  align?: 'left' | 'center';
};

/** One figure in a grey box: the number, what it is, and why. */
export function StatTile({ label, value, hint, tone = 'normal', align = 'left' }: Props) {
  const t = useT();
  const items = align === 'center' ? 'items-center' : '';

  return (
    <View className={`flex-1 gap-0.5 rounded-xl bg-surface p-3 ${items}`}>
      <AppText
        variant="bodyStrong"
        numberOfLines={1}
        className={tone === 'danger' ? 'text-danger' : ''}
      >
        {value}
      </AppText>
      <AppText
        variant="caption"
        numberOfLines={2}
        className={align === 'center' ? 'text-center' : ''}
      >
        {t(label)}
      </AppText>
      {hint ? (
        <AppText variant="caption" numberOfLines={2} className="text-faint">
          {t(hint)}
        </AppText>
      ) : null}
    </View>
  );
}
