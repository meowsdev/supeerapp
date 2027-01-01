import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useCartStore, NO_LINES } from '@/store/useCartStore';
import { useScheduleStore } from '@/store/useScheduleStore';
import { placementService } from '../placement.service';
import type { PlaceCartRequest, PlacedOrder } from '../placement.types';
import { useOrderPlaceFields } from './useOrderPlaceFields';

/**
 * Everything the confirm screen needs to turn one service's cart into an
 * order: what is in it, what it costs, where and when, and the call itself.
 */
export function usePlaceCart(serviceId: string) {
  const lines = useCartStore((state) => state.carts[serviceId]) ?? NO_LINES;
  // Filled from a partner's own page: the order is theirs from the start, nobody else is asked.
  const partnerUserId = useCartStore((state) => state.cartPartners[serviceId]);
  const clearCart = useCartStore((state) => state.clear);
  const picked = useScheduleStore((state) => state.schedules[serviceId]);
  const clearSchedule = useScheduleStore((state) => state.clear);

  const place = useOrderPlaceFields(picked);
  const [description, setDescription] = useState('');
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const items = useMemo(
    () =>
      lines.map((line) => ({
        variantId: line.variantId,
        quantity: line.priceUnit === 'FIXED' ? 1 : line.quantity,
      })),
    [lines]
  );

  const quote = useQuery({
    queryKey: queryKeys.placement.quote(serviceId, items),
    queryFn: () => placementService.quoteCart({ categoryId: serviceId, items }),
    enabled: items.length > 0,
    retry: false,
  });

  const submit = useMutation({
    mutationFn: () =>
      placementService.placeCart({
        ...(place.values as NonNullable<typeof place.values>),
        categoryId: serviceId,
        items,
        description: description.trim() || undefined,
        partnerUserId,
      } satisfies PlaceCartRequest),
    onSuccess: ({ order }) => {
      clearCart(serviceId);
      clearSchedule(serviceId);
      setPlaced(order);
    },
  });

  return {
    lines,
    picked,
    place,
    description,
    setDescription,
    quote,
    submit,
    placed,
    ready: Boolean(place.values) && items.length > 0 && !submit.isPending,
  };
}
