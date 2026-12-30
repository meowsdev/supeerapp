import { SegmentedTabs, type SegmentItem } from '@/components/ui';
import type { ServiceKind } from '../catalog.types';

/**
 * The two kinds of service (docs/digital-service.md), one level above the
 * category chips. Home & Field: a partner comes to the address. Digital:
 * delivered online.
 */
const KINDS: readonly SegmentItem<ServiceKind>[] = [
  { id: 'HOME', label: 'Home & Field Service' },
  { id: 'DIGITAL', label: 'Digital Service' },
];

export function ServiceKindTabs({
  active,
  onSelect,
}: {
  active: ServiceKind;
  onSelect: (kind: ServiceKind) => void;
}) {
  return <SegmentedTabs items={KINDS} active={active} onSelect={onSelect} />;
}
