import { useState } from 'react';
import type { ServiceKind } from '@/features/catalog/catalog.types';
import { toast } from '@/lib/toast';
import type { PartnerKindFilter } from '../inbox.types';

/**
 * What the partner directory is narrowed to: which kind of partner, which category, which of its services.
 * A signed-out person moves all of these; only the message at the end asks who they are.
 */
export function useDirectoryFilters() {
  const [kind, setKind] = useState<PartnerKindFilter>('ALL');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [serviceId, setServiceId] = useState<string | undefined>();

  /** Home & Field partners are not in the directory yet (owner, 2026-12-31): picking it says so and nothing moves. */
  const pickKind = (next: PartnerKindFilter) => {
    if (next === 'HOME') {
      toast.info('This feature is under development');
      return;
    }
    setKind(next);
  };

  const pickCategory = (next?: string) => {
    setCategoryId(next);
    // A service belongs to one category, so the picked one cannot survive the change.
    setServiceId(undefined);
  };

  return {
    kind,
    categoryId,
    serviceId,
    pickKind,
    pickCategory,
    pickService: setServiceId,
    /** What the directory is asked for. ALL and DIGITAL both mean digital partners today. */
    query: { kind: 'DIGITAL' as ServiceKind, categoryId, serviceId },
  };
}
