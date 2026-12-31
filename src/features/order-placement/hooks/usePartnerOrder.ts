import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { isCompletePhone } from '@/features/auth/components/PhoneField';
import { useScheduleStore } from '@/store/useScheduleStore';
import { placementService } from '../placement.service';
import type { PlacedOrder } from '../placement.types';
import { useOrderPlaceFields } from './useOrderPlaceFields';

/** Its own key, so a worker's form never borrows the day a client picked. */
export const PARTNER_ORDER_SCHEDULE_KEY = 'partner-order';

/** What the worker types about the job itself. */
export type PartnerOrderWork = {
  clientPhone: string;
  clientName: string;
  mainServiceName: string;
  subServiceName: string;
  description: string;
  /** Empty: the order waits for the price sent after the visit. */
  price: string;
};

const EMPTY: PartnerOrderWork = {
  clientPhone: '',
  clientName: '',
  mainServiceName: '',
  subServiceName: '',
  description: '',
  price: '',
};

/**
 * A Partner's or Specialist's own order for a client of theirs, by phone
 * number (`/order-placement/partner/custom`). The order is theirs at once and
 * is offered to nobody else. There is no client lookup here, unlike the
 * office's form: a worker must not read other people's names and addresses.
 */
export function usePartnerOrder() {
  const picked = useScheduleStore((state) => state.schedules[PARTNER_ORDER_SCHEDULE_KEY]);
  const openPicker = useScheduleStore((state) => state.open);
  const clearSchedule = useScheduleStore((state) => state.clear);
  const queryClient = useQueryClient();

  const [work, setWork] = useState<PartnerOrderWork>(EMPTY);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const place = useOrderPlaceFields(picked);

  const priceGiven = work.price.trim().length > 0;
  const missing = [
    !isCompletePhone(work.clientPhone) && "The client's number",
    !work.mainServiceName.trim() && 'Service',
    !work.subServiceName.trim() && 'What the work is',
    priceGiven && !(Number(work.price) > 0) && 'Price',
    ...place.missing,
  ].filter((field): field is string => Boolean(field));

  const submit = useMutation({
    mutationFn: () =>
      placementService.placeForClient({
        clientPhone: `+88${work.clientPhone}`,
        ...(work.clientName.trim() ? { clientName: work.clientName.trim() } : {}),
        mainServiceName: work.mainServiceName.trim(),
        subServiceName: work.subServiceName.trim(),
        ...(work.description.trim() ? { description: work.description.trim() } : {}),
        ...(priceGiven ? { price: Math.round(Number(work.price)) } : {}),
        districtId: place.districtId as number,
        upazilaId: place.upazilaId as number,
        addressDetail: place.addressDetail.trim(),
        scheduledDate: picked?.date as string,
        timeSlot: picked?.timeSlot as string,
      }),
    onSuccess: ({ order }) => {
      clearSchedule(PARTNER_ORDER_SCHEDULE_KEY);
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      setPlaced(order);
    },
  });

  return {
    work,
    setWork: (next: Partial<PartnerOrderWork>) => {
      // A refused order's line must not outlive the field it was about.
      if (submit.isError) submit.reset();
      setWork((current) => ({ ...current, ...next }));
    },
    place,
    picked,
    placed,
    submit,
    missing,
    ready: missing.length === 0 && !submit.isPending,
    openSchedule: () =>
      openPicker(PARTNER_ORDER_SCHEDULE_KEY, { mode: 'slot', goToConfirm: false }),
  };
}

export type PartnerOrder = ReturnType<typeof usePartnerOrder>;
