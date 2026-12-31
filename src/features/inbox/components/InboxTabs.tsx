import { View } from 'react-native';
import { SegmentedTabs, type SegmentItem } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { PartnerKindFilter } from '../inbox.types';

/** Which half of the Inbox is open: my own threads, or the partner directory. */
export type InboxSide = 'MINE' | 'PARTNERS';

/** What the right half can be narrowed to. Home & Field is listed but not built yet (owner, 2026-12-31). */
const KINDS: { key: PartnerKindFilter; label: string }[] = [
  { key: 'ALL', label: 'All Partner' },
  { key: 'DIGITAL', label: 'Digital Service' },
  { key: 'HOME', label: 'Home & Field Service' },
];

/**
 * The two halves at the top of the Inbox. The right one is also the directory's filter: tapping it opens
 * the short list of partner kinds and wears whichever was picked (owner's screens, 2026-12-31).
 */
export function InboxTabs({
  side,
  onSide,
  kind,
  onKind,
}: {
  side: InboxSide;
  onSide: (side: InboxSide) => void;
  kind: PartnerKindFilter;
  onKind: (kind: PartnerKindFilter) => void;
}) {
  const t = useT();
  const current = KINDS.find((one) => one.key === kind) ?? KINDS[0];

  const items: readonly SegmentItem<InboxSide>[] = [
    { id: 'MINE', label: 'My Inbox' },
    {
      id: 'PARTNERS',
      label: current.label,
      menu: {
        items: KINDS.map((one) => ({ key: one.key, label: t(one.label) })),
        selectedKey: kind,
        onSelect: (key) => onKind(key as PartnerKindFilter),
      },
    },
  ];

  /* 12px of canvas under the track: on this tab the list starts right below it,
     with no chips in between, and the two were reading as one block (owner, 2026-12-31). */
  return (
    <View className="pb-3">
      <SegmentedTabs items={items} active={side} onSelect={onSide} />
    </View>
  );
}
