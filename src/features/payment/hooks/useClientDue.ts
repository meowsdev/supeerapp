import { useMemo } from 'react';
import { useMyOrders } from '@/features/orders/hooks/useMyOrders';

/**
 * What the signed-in client owes, the way master-web works it out: it appears
 * the moment a package order is placed or the partner's price is accepted, and
 * it is gone once the order is paid — online here, or in cash to whoever did
 * the work. Built from the orders the app already loads, so nothing extra is
 * fetched.
 */
export function useClientDue() {
  const { data: orders, isLoading, refetch } = useMyOrders();

  const due = useMemo(() => {
    const unpaid = (orders ?? []).filter((order) => order.hasDue);
    return {
      orders: unpaid,
      total: unpaid.reduce((sum, order) => sum + order.dueAmount, 0),
    };
  }, [orders]);

  return { ...due, isLoading, isLoaded: !isLoading && orders !== undefined, refetch };
}
