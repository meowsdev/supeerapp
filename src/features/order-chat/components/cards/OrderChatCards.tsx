import { View } from 'react-native';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { useExtraCharges } from '../../hooks/useExtraCharges';
import { useScheduleChange } from '../../hooks/useScheduleChange';
import { AdvancePaymentCard } from './AdvancePaymentCard';
import { CompletionCard } from './CompletionCard';
import { ExpenseClaimsCard } from './ExpenseClaimsCard';
import { ExtraChargeCard } from './ExtraChargeCard';
import { OrderDeliveryCard } from './OrderDeliveryCard';
import { OrderTimingCard } from './OrderTimingCard';
import { QuoteCard } from './QuoteCard';
import { ReviewCard } from './ReviewCard';
import { RevisionCard } from './RevisionCard';
import { ScheduleChangeCard } from './ScheduleChangeCard';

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
}) {
  const isClient = role === 'CLIENT';
  const extra = useExtraCharges(order.id);
  const schedule = useScheduleChange(order.id);

  return (
    <View className="gap-3">
      <OrderTimingCard order={order} canAnswer={isClient} />

      <QuoteCard order={order} canAnswer={isClient} />

      {schedule.changes.map((change) => (
        <ScheduleChangeCard
          key={change.id}
          change={change}
          isAnswering={schedule.respond.isPending}
          onAnswer={(approve) => schedule.respond.mutate({ id: change.id, approve })}
        />
      ))}

      {extra.requests.map((request) => (
        <ExtraChargeCard
          key={request.id}
          request={request}
          canAnswer={isClient}
          isAnswering={extra.isAnswering}
          onApprove={() => extra.approve.mutate(request.id)}
          onReject={() => extra.reject.mutate(request.id)}
        />
      ))}

      <OrderDeliveryCard order={order} />

      <CompletionCard order={order} canPay={isClient} />

      <RevisionCard order={order} />

      {/* The worker's own parts and costs; a client never sees what they spent. */}
      <ExpenseClaimsCard order={order} role={role} />

      <ReviewCard order={order} canReview={isClient} />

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
