import { api } from '@/lib/api';
import type { Role } from '@/types/role.types';
import {
  toOrderSummary,
  type ApiOrder,
  type OrderStatus,
  type OrderStatusLogEntry,
  type OrderSummary,
} from './orders.types';

/**
 * The same endpoints serve all three roles: the backend answers with the
 * orders this person's active role may see.
 *
 * Two things the backend decides, not this app: it returns the plain order
 * rows, with no `{ data }` envelope, and `GET /orders` takes no `status`
 * filter — it refuses any query parameter it does not know — so a status chip
 * filters the list here.
 */
export const ordersService = {
  async list(viewer: Role | null, status?: OrderStatus): Promise<OrderSummary[]> {
    const { data } = await api.get<ApiOrder[]>('/orders');
    const orders = status ? data.filter((order) => order.orderStatus === status) : data;
    return orders.map((order) => toOrderSummary(order, viewer));
  },

  async detail(id: string, viewer: Role | null): Promise<OrderSummary> {
    return toOrderSummary(await ordersService.full(id), viewer);
  },

  /** The whole row, for the order's own screen: its card needs more than a list row shows. */
  async full(id: string): Promise<ApiOrder> {
    const { data } = await api.get<ApiOrder>(`/orders/${id}`);
    return data;
  },

  /**
   * The worker takes the order they were offered. Several were offered it at
   * once, so the backend decides who was first; accepting starts the work.
   */
  async accept(id: string): Promise<ApiOrder> {
    const { data } = await api.patch<ApiOrder>(`/orders/${id}/status`, {
      orderStatus: 'IN_PROGRESS',
    });
    return data;
  },

  /** Every move this order's status made, oldest first: the chat draws each as its own line. */
  async statusLog(id: string): Promise<OrderStatusLogEntry[]> {
    const { data } = await api.get<OrderStatusLogEntry[]>(`/orders/${id}/status-log`);
    return data;
  },

  /** Turn down my own offer. The order stays open for the others. */
  async declineOffer(id: string): Promise<void> {
    await api.post(`/orders/${id}/decline-offer`);
  },
};
