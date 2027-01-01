import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { CUSTOM_SCHEDULE_KEY, useScheduleStore } from '@/store/useScheduleStore';
import { placementService } from '../placement.service';
import type { OrderPlaceValues, PlacedOrder } from '../placement.types';
import type { CustomProblem } from './useCustomProblem';
import { useOrderPlaceFields } from './useOrderPlaceFields';

/**
 * Everything the custom request screen needs to turn the answers into an
 * order: where and when, what is still missing, and the call itself. The
 * order is placed with no price (`/order-placement/custom`), which is what
 * makes it custom.
 */
export function usePlaceCustom(problem: CustomProblem, partnerUserId?: string) {
  const picked = useScheduleStore((state) => state.schedules[CUSTOM_SCHEDULE_KEY]);
  const openPicker = useScheduleStore((state) => state.open);
  const clearSchedule = useScheduleStore((state) => state.clear);

  const place = useOrderPlaceFields(picked, problem.kind);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const submit = useMutation({
    mutationFn: () =>
      placementService.placeCustom({
        ...(place.values as OrderPlaceValues),
        categoryId: problem.chosenId,
        description: problem.description.trim(),
        // Picked before the form: the order is theirs from the start and nobody else is asked.
        partnerUserId,
      }),
    onSuccess: ({ order }) => {
      clearSchedule(CUSTOM_SCHEDULE_KEY);
      setPlaced(order);
    },
  });

  return {
    place,
    picked,
    placed,
    submit,
    /** A digital request is delivered online, so the picker asks for a deadline alone. */
    openSchedule: () =>
      openPicker(CUSTOM_SCHEDULE_KEY, {
        mode: problem.isDigital ? 'date' : 'slot',
        goToConfirm: false,
      }),
    missing: [...problem.missing, ...place.missing],
    ready: Boolean(place.values) && problem.isDone && !submit.isPending,
  };
}
