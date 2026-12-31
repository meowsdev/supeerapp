import { FlashList } from '@shopify/flash-list';
import { View, type RefreshControlProps } from 'react-native';
import type { ReactElement } from 'react';
import { TAB_BAR_SPACE, type ChromeScroll } from '@/components/layout';
import { AppText, EmptyState } from '@/components/ui';
import { ReceiptButton } from '@/features/invoice/components/ReceiptButton';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { HistoryRow } from '../hooks/useOrderHistory';
import type { OrderSummary } from '../orders.types';
import { OrderRow } from './OrderRow';

/**
 * The orders that are over, month by month: every receipt the person has, in one place. The same
 * row as the live list, so an order looks the same wherever it is read.
 */
export function OrderHistoryList({
  rows,
  refreshControl,
  scroll,
}: {
  rows: HistoryRow[];
  refreshControl: ReactElement<RefreshControlProps>;
  /** Rolls the screen's header and filters away as this list is read. */
  scroll?: ChromeScroll;
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No finished orders yet"
        hint="An order moves here once it is completed or cancelled."
      />
    );
  }

  return (
    <View className="mx-2 mt-3 flex-1 overflow-hidden rounded-2xl bg-white">
      <FlashList
        data={rows}
        keyExtractor={(row) => `${row.kind}-${row.key}`}
        getItemType={(row) => row.kind}
        renderItem={({ item }) =>
          item.kind === 'month' ? (
            <MonthHeading label={item.label} spent={item.spent} count={item.count} />
          ) : (
            <FinishedOrder order={item.order} />
          )
        }
        refreshControl={refreshControl}
        {...scroll}
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      />
    </View>
  );
}

/**
 * One order that is over: the list's own row, and under a completed one the receipt. A cancelled
 * order has none — there was no bill to pay, so there is nothing to print.
 */
function FinishedOrder({ order }: { order: OrderSummary }) {
  return (
    <View className="border-b border-field">
      <OrderRow order={order} />
      {order.status === 'COMPLETED' ? <ReceiptButton orderId={order.id} /> : null}
    </View>
  );
}

/** One month: its name, how many orders it held and what was spent in it. */
function MonthHeading({ label, spent, count }: { label: string; spent: number; count: number }) {
  const t = useT();

  return (
    <View className="flex-row items-end justify-between gap-3 border-b border-line bg-field px-3 py-2">
      <AppText variant="bodyStrong">{label}</AppText>
      <AppText variant="caption">
        {`${count} ${t(count === 1 ? 'order' : 'orders')} · ${formatAmount(spent)}`}
      </AppText>
    </View>
  );
}
