import { api } from '@/lib/api';
import type {
  DistrictOption,
  OrderConfirmNotice,
  PlaceCartRequest,
  PartnerOrderRequest,
  PlaceCustomRequest,
  PlacedOrder,
  PriceQuote,
  UpazilaOption,
} from './placement.types';

/**
 * Placing an order, the same endpoints the web uses. Reading the time slots
 * and the districts needs no account; the quote and the order itself do.
 */
export const placementService = {
  /** The visit windows the client may pick, straight from the backend. */
  async timeSlots(): Promise<string[]> {
    const { data } = await api.get<{ timeSlots: string[] }>('/order-placement/catalog');
    return data.timeSlots ?? [];
  },

  async districts(): Promise<DistrictOption[]> {
    const { data } = await api.get<DistrictOption[]>('/locations/districts');
    return data;
  },

  async upazilas(districtId: number): Promise<UpazilaOption[]> {
    const { data } = await api.get<UpazilaOption[]>(`/locations/districts/${districtId}/upazilas`);
    return data;
  },

  async quoteCart(body: Pick<PlaceCartRequest, 'categoryId' | 'items'>): Promise<PriceQuote> {
    const { data } = await api.post<PriceQuote>('/order-placement/cart/quote', body);
    return data;
  },

  async placeCart(body: PlaceCartRequest): Promise<{ order: PlacedOrder; quote: PriceQuote }> {
    const { data } = await api.post<{ order: PlacedOrder; quote: PriceQuote }>(
      '/order-placement/cart',
      body
    );
    return data;
  },

  /** A custom request: placed with no price, exactly as the web places it. */
  async placeCustom(body: PlaceCustomRequest): Promise<{ order: PlacedOrder }> {
    const { data } = await api.post<{ order: PlacedOrder }>('/order-placement/custom', body);
    return data;
  },

  /**
   * A Partner's or Specialist's own order for one of their clients. It is
   * theirs at once and is never offered to another partner; a specialist's
   * goes to the partner they work for, with the specialist on it.
   */
  async placeForClient(body: PartnerOrderRequest): Promise<{ order: PlacedOrder }> {
    const { data } = await api.post<{ order: PlacedOrder }>('/order-placement/partner/custom', body);
    return data;
  },

  async notice(): Promise<OrderConfirmNotice> {
    const { data } = await api.get<OrderConfirmNotice>('/order-confirm-flow/notice');
    return data;
  },

  async agreeToNotice(orderId: string): Promise<void> {
    await api.post(`/order-confirm-flow/orders/${orderId}/agree`);
  },
};
