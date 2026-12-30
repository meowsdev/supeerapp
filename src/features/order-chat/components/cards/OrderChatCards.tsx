import { View } from 'react-native';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { AdvancePaymentCard } from './AdvancePaymentCard';
import { QuoteCard } from './QuoteCard';

/**
 * Every card the order itself puts in the chat, in one place: what the order
 * is waiting on and what can be done about it. They sit under the messages,
 * nearest the message box, because on a phone the thing to do next should be
 * the first thing seen (the web keeps them in the timeline by time).
 *
 * Who may act on a card follows from the role, never from a screen of its own.
 */
export function OrderChatCards({
  order,
  role,
}: {
  order: ApiOrder;
  role: Role | null;
  viewerId?: string;
}) {
  const isClient = role === 'CLIENT';

  return (
    <View className="gap-3">
      <QuoteCard order={order} canAnswer={isClient} />

      {(order.advancePayments ?? []).map((payment) => (
        <AdvancePaymentCard
          key={payment.createdAt}
          order={order}
          payment={payment}
          isMine={isClient}
        />
      ))}
    </View>
  );
}
