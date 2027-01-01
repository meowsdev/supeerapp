import { useMemo } from 'react';
import { ChipRow, RemotePicture } from '@/components/ui';
import { useServiceGroups } from '../hooks/useCatalog';
import type { ServiceKind } from '../catalog.types';

/** The category picture in a chip: square with soft corners, inside the 44px pill. */
const CHIP_ICON = 26;

/**
 * The catalog's category chips, already narrowed to the kind of work on show. The admin's own
 * picture rides in front of the name, as on the web; a category with nothing uploaded is its name
 * alone — never a stand-in icon.
 */
export function ServiceGroupChips({
  kind,
  groupId,
  onSelect,
}: {
  kind: ServiceKind;
  groupId?: string;
  onSelect: (groupId?: string) => void;
}) {
  const { groups, isLoading } = useServiceGroups(kind);

  const chips = useMemo(
    () =>
      groups.map((group) => ({
        id: group.id,
        label: group.name,
        leading: group.iconUrl ? (
          <RemotePicture source={group.iconUrl} size={CHIP_ICON} rounded={8} />
        ) : undefined,
      })),
    [groups]
  );

  return <ChipRow items={chips} loading={isLoading} activeId={groupId} onSelect={onSelect} />;
}
