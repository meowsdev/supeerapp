import { ScrollView, View } from 'react-native';
import { CHIP_HEIGHT, Chip } from './Chip';
import { Skeleton } from './Skeleton';
import { useT } from '@/lib/i18n';

export type ChipItem = {
  id: string;
  label: string;
  leading?: React.ReactNode;
};

type Props = {
  items: ChipItem[];
  /** undefined means the "All" chip is the picked one. */
  activeId?: string;
  onSelect: (id?: string) => void;
  loading?: boolean;
  /** Leave out to drop the "All" chip. */
  allLabel?: string | null;
  /**
   * A second choice pinned to the right of the row, which the chips scroll under: the Inbox's
   * "All Services" list, once a category is picked. Leave it out and the row is chips alone.
   */
  trailing?: React.ReactNode;
};

/**
 * One horizontal row of filter chips, used by every list in the app.
 *
 * The row's height is fixed on purpose: a horizontal ScrollView inside a
 * column stretches to fill what is left, which is what made the chips swallow
 * half the screen. One service or a thousand, this row is the same height.
 */
export function ChipRow({
  items,
  activeId,
  onSelect,
  loading = false,
  allLabel = 'All',
  trailing,
}: Props) {
  const t = useT();

  return (
    <View style={{ height: CHIP_HEIGHT + 18 }} className="justify-center">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          alignItems: 'center',
          gap: 8,
          paddingLeft: 12,
          // The pinned choice must not sit on top of the last chip once the row is scrolled to its end.
          paddingRight: trailing ? TRAILING_SPACE : 12,
        }}
      >
        {loading
          ? [0, 1, 2].map((key) => (
              <Skeleton key={key} className="w-28 rounded-full" style={{ height: CHIP_HEIGHT }} />
            ))
          : [
              allLabel ? (
                <Chip
                  key="__all"
                  label={t(allLabel)}
                  selected={!activeId}
                  onPress={() => onSelect(undefined)}
                />
              ) : null,
              ...items.map((item) => (
                <Chip
                  key={item.id}
                  label={item.label}
                  leading={item.leading}
                  selected={item.id === activeId}
                  onPress={() => onSelect(item.id)}
                />
              )),
            ]}
      </ScrollView>

      {trailing ? (
        <View className="absolute right-3" pointerEvents="box-none">
          {trailing}
        </View>
      ) : null}
    </View>
  );
}

/** How much of the row's right end the pinned choice takes. */
const TRAILING_SPACE = 160;
