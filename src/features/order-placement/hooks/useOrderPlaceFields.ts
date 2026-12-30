import { useState } from 'react';
import type { ServiceKind } from '@/features/catalog/catalog.types';
import { useAuthStore } from '@/store/useAuthStore';
import { defaultAddress } from '@/types/user.types';
import type { PickedSchedule } from '@/store/useScheduleStore';
import type { OrderPlaceValues } from '../placement.types';

/**
 * Where and when the work is done. It starts filled in with the place of the
 * client's last order, which the backend keeps on their profile, and with the
 * day and window Tap to Schedule already picked.
 *
 * A digital job is delivered online (docs/digital-service.md): it has no
 * place and no visit window, and its day is the delivery deadline.
 */
export function useOrderPlaceFields(picked?: PickedSchedule, kind: ServiceKind = 'HOME') {
  const isDigital = kind === 'DIGITAL';
  const user = useAuthStore((state) => state.user);
  const hasSavedArea = Boolean(user?.districtId && user?.upazilaId);

  const [districtId, setDistrictId] = useState<number | null>(
    hasSavedArea ? (user?.districtId ?? null) : null
  );
  const [upazilaId, setUpazilaId] = useState<number | null>(
    hasSavedArea ? (user?.upazilaId ?? null) : null
  );
  const [addressDetail, setAddressDetail] = useState(defaultAddress(user));

  const selectDistrict = (next: number) => {
    setDistrictId(next);
    // The upazilas of a different district: the old pick is not one of them.
    setUpazilaId(null);
  };

  const missing = [
    !isDigital && !districtId && 'District',
    !isDigital && !upazilaId && 'Upazila',
    !isDigital && !addressDetail.trim() && 'Address',
    !picked?.date && (isDigital ? 'Deadline' : 'Date'),
    !isDigital && !picked?.timeSlot && 'Time',
  ].filter((field): field is string => Boolean(field));

  const values: OrderPlaceValues | null =
    missing.length > 0 || !picked
      ? null
      : isDigital
        ? { scheduledDate: picked.date }
        : {
            districtId: districtId as number,
            upazilaId: upazilaId as number,
            addressDetail: addressDetail.trim(),
            scheduledDate: picked.date,
            timeSlot: picked.timeSlot,
          };

  return {
    districtId,
    upazilaId,
    addressDetail,
    selectDistrict,
    setUpazilaId,
    setAddressDetail,
    missing,
    values,
  };
}
