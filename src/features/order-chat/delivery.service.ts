import { api } from '@/lib/api';

/** One handover of the finished digital work. `link` is null while money is owed. */
export type OrderDeliveryItem = {
  id: string;
  note?: string | null;
  createdAt: string;
  isMine: boolean;
  link: string | null;
};

export type OrderDeliveryList = {
  /** True only for the client of an unpaid order: the links stay shut until it is paid. */
  isLocked: boolean;
  dueAmount: number;
  canAdd: boolean;
  /** Delivered and paid for, waiting for the client to say it is good. */
  isAwaitingAcceptance?: boolean;
  /** Only the client of such an order: nobody accepts their own work. */
  canAccept?: boolean;
  /** When saying nothing starts counting as yes. Null when nothing is waiting. */
  autoAcceptAt?: string | null;
  items: OrderDeliveryItem[];
};

/**
 * A digital order's finished work, handed over as a link (owner, 2026-12-12).
 * A Home & Field order is finished on site and never calls this.
 */
export const deliveryService = {
  async list(orderId: string): Promise<OrderDeliveryList> {
    const { data } = await api.get<OrderDeliveryList>(`/orders/${orderId}/deliveries`);
    return data;
  },

  /** The worker hands the finished work over as a link. */
  async add(orderId: string, body: { link: string; note?: string }): Promise<OrderDeliveryItem> {
    const { data } = await api.post<OrderDeliveryItem>(`/orders/${orderId}/deliveries`, body);
    return data;
  },

  /** The client says the work is good, which closes the order. */
  async accept(orderId: string): Promise<void> {
    await api.post(`/orders/${orderId}/deliveries/accept`);
  },
};
