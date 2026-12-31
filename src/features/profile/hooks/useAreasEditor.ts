import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useLocationOptions } from '@/features/order-placement/hooks/usePlacement';
import { toast } from '@/lib/toast';
import { profileService } from '../profile.service';
import type { MyServiceArea } from '../profile.types';

/**
 * The upazilas a Partner takes orders in, as master-web's
 * `PartnerAreasSection` sets them: pick a district, tick the upazilas inside
 * it. An order is offered to the partners of its upazila first and then of
 * its district, so a partner with no area gets no new orders at all.
 *
 * The district of each ticked upazila is kept beside it, which is what the
 * backend stores and what lets that fallback work.
 */
export function useAreasEditor() {
  const queryClient = useQueryClient();
  const myAreas = useQuery({
    queryKey: queryKeys.profile.areas,
    queryFn: profileService.myAreas,
    staleTime: 60_000,
    retry: false,
  });

  const [districtId, setDistrictId] = useState<number | null>(null);
  const [picked, setPicked] = useState<Map<number, number> | null>(null);
  const { districts, upazilas } = useLocationOptions(districtId);

  const saved = useMemo(
    () => new Map((myAreas.data ?? []).map((area) => [area.upazilaId, area.districtId])),
    [myAreas.data]
  );
  const selected = picked ?? saved;

  const toggleUpazila = (upazilaId: number) => {
    if (districtId === null) return;
    const next = new Map(selected);
    if (next.has(upazilaId)) next.delete(upazilaId);
    else next.set(upazilaId, districtId);
    setPicked(next);
  };

  const allShownOn = upazilas.length > 0 && upazilas.every((one) => selected.has(one.id));
  const toggleAllShown = () => {
    if (districtId === null) return;
    const next = new Map(selected);
    upazilas.forEach((one) => (allShownOn ? next.delete(one.id) : next.set(one.id, districtId)));
    setPicked(next);
  };

  const asRows = (): MyServiceArea[] =>
    [...selected].map(([upazilaId, district]) => ({ districtId: district, upazilaId }));

  const save = useMutation({
    mutationFn: () => profileService.saveAreas(asRows()),
    onSuccess: (rows) => {
      queryClient.setQueryData(queryKeys.profile.areas, rows);
      setPicked(null);
      toast.success('Saved. New orders now reach you from these areas.');
    },
    onError: () => toast.error('Your areas could not be saved.'),
  });

  return {
    isLoading: myAreas.isLoading,
    districts,
    districtId,
    setDistrictId,
    upazilas,
    isOn: (upazilaId: number) => selected.has(upazilaId),
    toggleUpazila,
    allShownOn,
    toggleAllShown,
    chosenCount: selected.size,
    hasChanges: picked !== null,
    save,
  };
}
