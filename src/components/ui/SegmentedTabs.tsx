import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { SoftTint } from './SoftTint';
import { useT } from '@/lib/i18n';

export type SegmentItem<T extends string> = {
  id: T;
  label: string;
};

type Props<T extends string> = {
  items: readonly SegmentItem<T>[];
  active: T;
  onSelect: (id: T) => void;
};

/**
 * A choice of which list, one level above the chips: a white track with the
 * picked half raised out of it. The app's version of the web's UnderlineTabs.
 */
export function SegmentedTabs<T extends string>({ items, active, onSelect }: Props<T>) {
  return (
    <View className="mx-3.5 h-[52px] flex-row items-center rounded-full bg-white p-1">
      {items.map((item) => {
        const picked = item.id === active;

        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            className={`h-full flex-1 items-center justify-center overflow-hidden rounded-full ${
              picked ? 'border border-chip bg-white' : ''
            }`}
          >
            {picked ? <SoftTint className="rounded-full" /> : null}
            <Label label={item.label} picked={picked} />
          </Pressable>
        );
      })}
    </View>
  );
}

function Label({ label, picked }: { label: string; picked: boolean }) {
  const t = useT();
  return (
    <AppText variant={picked ? 'bodyStrong' : 'body'} className={picked ? 'text-ink' : 'text-muted'}>
      {t(label)}
    </AppText>
  );
}
