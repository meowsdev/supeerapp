import { useMemo } from 'react';
import type { OrderSummary } from '../orders.types';

/**
 * One line of the history list: a month's heading, or an order under it. The list is flat so one
 * FlashList draws both, the way a phone's call history or a bank statement reads.
 */
export type HistoryRow =
  | { kind: 'month'; key: string; label: string; spent: number; count: number }
  | { kind: 'order'; key: string; order: OrderSummary };

/** "December 2026": the heading a month's orders sit under. */
const monthLabel = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(date);

/** The month an order belongs to, as a sortable key. */
const monthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

const matches = (order: OrderSummary, needle: string) =>
  !needle ||
  order.code.toLowerCase().includes(needle) ||
  order.title.toLowerCase().includes(needle) ||
  order.counterpartName.toLowerCase().includes(needle);

/**
 * The orders that are over — completed and cancelled — newest first and cut into months, with
 * what each month came to. A running order is not history and never appears here.
 *
 * The month's total counts completed orders only: a cancelled one was never paid for, and adding
 * it would make the month read higher than the client actually spent.
 */
export function useOrderHistory(orders: OrderSummary[], search: string): HistoryRow[] {
  return useMemo(() => {
    const needle = search.trim().toLowerCase();
    const finished = orders
      .filter((order) => order.finishedAt && matches(order, needle))
      .sort((first, second) => (second.finishedAt ?? '').localeCompare(first.finishedAt ?? ''));

    const rows: HistoryRow[] = [];
    let openMonth = '';

    for (const order of finished) {
      const date = new Date(order.finishedAt as string);
      const key = monthKey(date);

      if (key !== openMonth) {
        openMonth = key;
        const ofMonth = finished.filter(
          (other) => monthKey(new Date(other.finishedAt as string)) === key
        );
        rows.push({
          kind: 'month',
          key,
          label: monthLabel(date),
          spent: ofMonth
            .filter((other) => other.status === 'COMPLETED')
            .reduce((sum, other) => sum + other.amount, 0),
          count: ofMonth.length,
        });
      }

      rows.push({ kind: 'order', key: order.id, order });
    }

    return rows;
  }, [orders, search]);
}
