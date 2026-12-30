import { useQueries, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { placementService } from '@/features/order-placement/placement.service';
import { useLocationOptions } from '@/features/order-placement/hooks/usePlacement';
import { useAuthStore } from '@/store/useAuthStore';
import { profileService } from '../profile.service';

/** The upazila names of several districts at once, sharing the form's cache. */
function useUpazilaNames(districtIds: number[]) {
  const lists = useQueries({
    queries: districtIds.map((districtId) => ({
      queryKey: queryKeys.locations.upazilas(districtId),
      queryFn: () => placementService.upazilas(districtId),
      staleTime: Infinity,
    })),
  });

  const names = new Map<number, string>();
  lists.forEach((list) => list.data?.forEach((upazila) => names.set(upazila.id, upazila.name)));
  return names;
}

/** One district with the upazilas inside it this partner travels to. */
export type AreaGroup = { districtId: number; district: string; upazilas: string[] };

/**
 * What a worker offers and where they work — the web's "Services I offer" and
 * "Where I work", read-only. The service rows come with the skills, so only
 * the area names need the location lists.
 *
 * A specialist has services but no areas of their own (the areas belong to a
 * partner profile), so that call is left unasked for them.
 */
export function useMyOfferings() {
  const role = useAuthStore((state) => state.activeRole);
  const works = role === 'PARTNER' || role === 'SPECIALIST';

  const skills = useQuery({
    queryKey: queryKeys.profile.skills,
    queryFn: profileService.mySkills,
    enabled: works,
    staleTime: 60_000,
  });

  const areas = useQuery({
    queryKey: queryKeys.profile.areas,
    queryFn: profileService.myAreas,
    enabled: role === 'PARTNER',
    staleTime: 60_000,
    retry: false,
  });

  const { districts } = useLocationOptions(null);
  const areaRows = areas.data ?? [];
  const districtIds = [...new Set(areaRows.map((area) => area.districtId))];
  const upazilaNames = useUpazilaNames(districtIds);

  const services = (skills.data ?? [])
    .filter((skill) => skill.isActive !== false && skill.service)
    .map((skill) => ({ id: skill.serviceId, name: skill.service?.name ?? '' }));

  const areaGroups: AreaGroup[] = districtIds.map((districtId) => ({
    districtId,
    district: districts.find((district) => district.id === districtId)?.name ?? '',
    upazilas: areaRows
      .filter((area) => area.districtId === districtId)
      .map((area) => upazilaNames.get(area.upazilaId) ?? ''),
  }));

  return {
    services,
    areaGroups,
    hasAreas: role === 'PARTNER',
    isLoading: skills.isLoading || areas.isLoading,
  };
}
