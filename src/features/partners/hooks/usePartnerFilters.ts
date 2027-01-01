import { useState } from 'react';

/**
 * What the partner directory is narrowed to below the kind tabs: which category, and which of its
 * services. The kind (Home & Field / Digital) is the screen's own, shared with the catalog beside it.
 *
 * A signed-out person moves all of these; only the message at the end asks who they are.
 */
export function usePartnerFilters() {
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [serviceId, setServiceId] = useState<string | undefined>();

  const pickCategory = (next?: string) => {
    setCategoryId(next);
    // A service belongs to one category, so the picked one cannot survive the change.
    setServiceId(undefined);
  };

  /** Switching the kind of work drops both: a category belongs to one kind. */
  const clear = () => {
    setCategoryId(undefined);
    setServiceId(undefined);
  };

  return { categoryId, serviceId, pickCategory, pickService: setServiceId, clear };
}

export type PartnerFiltersState = ReturnType<typeof usePartnerFilters>;
