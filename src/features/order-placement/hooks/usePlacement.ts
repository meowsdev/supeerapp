import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { placementService } from '../placement.service';

const FOREVER = { staleTime: Infinity } as const;

/** The visit windows, the same list for everyone, cached for the session. */
export function useTimeSlots() {
  return useQuery({
    queryKey: queryKeys.placement.catalog,
    queryFn: placementService.timeSlots,
    staleTime: 5 * 60_000,
  });
}

/** The districts, and the upazilas of the one that is chosen. */
export function useLocationOptions(districtId: number | null) {
  const chosen = typeof districtId === 'number' && districtId > 0 ? districtId : null;

  const districts = useQuery({
    queryKey: queryKeys.locations.districts,
    queryFn: placementService.districts,
    ...FOREVER,
  });

  const upazilas = useQuery({
    queryKey: queryKeys.locations.upazilas(chosen),
    queryFn: () => placementService.upazilas(chosen as number),
    enabled: chosen !== null,
    ...FOREVER,
  });

  return {
    districts: districts.data ?? [],
    upazilas: chosen === null ? [] : (upazilas.data ?? []),
    isLoading: districts.isLoading,
  };
}

/** The words of the notice shown once an order is placed. Needs an account. */
export function useOrderNotice(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.placement.notice,
    queryFn: placementService.notice,
    enabled,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/**
 * `Cumilla · Debidwar` for a saved order's area. The districts and upazilas
 * are the same cached lists the address form uses; an area that is not loaded
 * yet simply reads empty rather than showing a stale name.
 */
export function useAreaLabel(districtId?: number | null, upazilaId?: number | null): string {
  const { districts, upazilas } = useLocationOptions(districtId ?? null);
  const district = districts.find((one) => one.id === districtId)?.name;
  const upazila = upazilas.find((one) => one.id === upazilaId)?.name;
  return [district, upazila].filter(Boolean).join(' · ');
}
