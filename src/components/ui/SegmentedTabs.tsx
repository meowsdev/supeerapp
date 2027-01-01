import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { Dropdown, type DropdownItem } from './Dropdown';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

export type SegmentItem<T extends string> = {
  id: T;
  label: string;
  /**
   * Picking this half opens a short list instead of only switching to it, and its label is whatever was
   * picked there last (the Inbox's "All Partner" / "Digital Service"). Left out, the half is a plain tab.
   */
  menu?: {
    items: DropdownItem[];
    selectedKey?: string;
    onSelect: (key: string) => void;
  };
};

type Props<T extends string> = {
  items: readonly SegmentItem<T>[];
  active: T;
  onSelect: (id: T) => void;
  /**
   * A control of its own, **outside** the track and on its left: the first tab's Services / Partners
   * toggle (owner's drawing, 2027-01-01). It used to share the track, which read as three halves of one
   * question; it is a separate question, so it is a separate part. It hugs its words and the track takes
   * the rest.
   */
  leading?: React.ReactNode;
};

/**
 * A choice of which list, one level above the chips: a white track with the
 * picked half raised out of it. The app's version of the web's UnderlineTabs.
 *
 * The picked half is **white with a hairline and a soft shadow**, not a brand
 * tint (owner's mockup, 2026-12-31). It is the one picked thing in the app
 * that is raised rather than tinted: the track it sits in is already white, so
 * a tint would read as a second colour on a surface that has none, and the
 * lift is what the mockup uses to say which half is chosen.
 */
export function SegmentedTabs<T extends string>({ items, active, onSelect, leading }: Props<T>) {
  return (
    // 10px down each side: the same gutter the stacks below keep (`ROW_GUTTER`),
    // so the track and the cards share one edge instead of stepping in and out.
    <View className="mx-2.5 flex-row items-center gap-2">
      {leading}
      <View className="h-[52px] flex-1 flex-row items-center rounded-full bg-white p-1">
      {items.map((item) => {
        const picked = item.id === active;
        /*
         * `will-change-variable` is react-native-css's own marker, and it draws nothing. The shadow
         * on the picked half is built from CSS variables, so a half that gains or loses `shadow-sm`
         * gains or loses a variable — and the library answers that by resetting the component's
         * state and re-mounting everything inside it. On the Inbox that meant the whole partner
         * directory was rebuilt on every tap of a tab. The marker keeps the variable list present
         * in both states, so only the shadow changes (owner's log, 2026-12-31).
         */
        const half = `will-change-variable h-full flex-1 items-center justify-center rounded-full ${
          picked ? 'border border-chip bg-white shadow-sm' : ''
        }`;
        /* A long name ("Home & Field Service") is cut, never allowed to push the chevron out of the half. */
        const face = (
          <View className="min-w-0 max-w-full flex-row items-center gap-1 px-3">
            <Label label={item.label} picked={picked} />
            {item.menu ? (
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={18}
                color={picked ? colors.ink : colors.muted}
                strokeWidth={2}
              />
            ) : null}
          </View>
        );

        if (!item.menu) {
          return (
            <Pressable key={item.id} onPress={() => onSelect(item.id)} className={half}>
              {face}
            </Pressable>
          );
        }

        return (
          <View key={item.id} className="h-full flex-1">
            <Dropdown
              fill
              items={item.menu.items}
              selectedKey={item.menu.selectedKey}
              onSelect={(key) => {
                // Choosing from the list is also choosing this half: on the Inbox, picking a kind of
                // partner is how the directory is opened at all.
                onSelect(item.id);
                item.menu!.onSelect(key);
              }}
            >
              <View className={half}>{face}</View>
            </Dropdown>
          </View>
        );
      })}
      </View>
    </View>
  );
}

function Label({ label, picked }: { label: string; picked: boolean }) {
  const t = useT();
  return (
    <AppText
      variant={picked ? 'bodyStrong' : 'body'}
      numberOfLines={1}
      className={`shrink ${picked ? 'text-ink' : 'text-muted'}`}
    >
      {t(label)}
    </AppText>
  );
}
