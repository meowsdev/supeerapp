import { api } from '@/lib/api';
import type { NewOrderQuote, OrderQuote } from './quote.types';

/**
 * The prices a partner sends for a custom order, and the client's answer —
 * master-web's own three endpoints, nothing added to the backend for the app.
 */
export const quoteService = {
  /** Every price sent for this order, oldest first, as the backend orders them. */
  async list(orderId: string): Promise<OrderQuote[]> {
    const { data } = await api.get<OrderQuote[]>(`/orders/${orderId}/quotes`);
    return data;
  },

  /** The worker sends a price: its lines, a note, and a digital order's new deadline. */
  async create(orderId: string, body: NewOrderQuote): Promise<OrderQuote> {
    const { data } = await api.post<OrderQuote>(`/orders/${orderId}/quotes`, body);
    return data;
  },

  /** The client agrees: this price becomes the order's. */
  async accept(quoteId: string): Promise<OrderQuote> {
    const { data } = await api.patch<OrderQuote>(`/orders/quotes/${quoteId}/accept`);
    return data;
  },

  /** The client refuses: the order is cancelled and there is nothing to pay. */
  async reject(quoteId: string): Promise<OrderQuote> {
    const { data } = await api.patch<OrderQuote>(`/orders/quotes/${quoteId}/reject`);
    return data;
  },

  /**
   * A digital price is accepted by paying it (owner, 2026-12-29): the gateway
   * page opens and the backend accepts the price when the money is confirmed.
   */
  async startQuotePayment(quoteId: string): Promise<{ tranId: string; gatewayUrl: string }> {
    const { data } = await api.post<{ tranId: string; gatewayUrl: string }>(
      `/payment-gateway/quote/${quoteId}/pay`,
      {}
    );
    return data;
  },
};
