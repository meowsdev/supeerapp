import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { formatAmount, formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useOrderQuotes } from '../../hooks/useOrderQuotes';
import { QUOTE_STATUS_LABEL, type OrderQuote } from '../../quote.types';
import { ChatCard } from './ChatCard';
import { QuoteLines } from './QuoteLines';

/** Same as the backend: a price sent to a client who has not verified their number is accepted after this. */
const UNVERIFIED_AUTO_ACCEPT_MINUTES = 15;

const autoAcceptClock = (iso: string) =>
  formatTime(new Date(new Date(iso).getTime() + UNVERIFIED_AUTO_ACCEPT_MINUTES * 60_000));

/**
 * A custom order's price in the chat, item by item, with Accept and Reject —
 * master-web's `QuoteCard`. Before any price arrives it says the visit is
 * free and the price will come here. `canAnswer` is the client's alone: a
 * partner or specialist reads the very same card without the two buttons.
 *
 * A digital order is accepted by paying it, in one action (owner,
 * 2026-12-29); nothing about the order moves until the money is in.
 */
export function QuoteCard({ order, canAnswer }: { order: ApiOrder; canAnswer: boolean }) {
  const t = useT();
  const isPricePending = Boolean(order.isPricePending);
  const { quotes, accept, acceptAndPay, reject, isAnswering } = useOrderQuotes(
    order.id,
    isPricePending
  );

  if (!isPricePending && quotes.length === 0) return null;

  // The client answers once a partner has taken the order: the chat opens then.
  const isTaken = order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS';
  const isDigital = order.serviceKind === 'DIGITAL';
  const nothingWaiting = quotes.every((quote) => quote.status !== 'PENDING');

  const answer = (quote: OrderQuote) => (
    <View className="gap-1.5 pt-1">
      <View className="flex-row gap-2">
        <Button
          label={t('Reject')}
          variant="danger"
          size="xs"
          className="flex-1"
          disabled={isAnswering}
          onPress={() => reject.mutate(quote.id)}
        />
        <Button
          label={
            isDigital
              ? `${t('Accept & Pay')} ${formatAmount(Number(quote.totalAmount))}`
              : t('Accept')
          }
          size="xs"
          className="flex-1"
          loading={accept.isPending || acceptAndPay.isPending}
          disabled={isAnswering}
          onPress={() => (isDigital ? acceptAndPay : accept).mutate(quote.id)}
        />
      </View>
      <AppText variant="caption" className="text-center text-muted">
        {t('Rejecting cancels the order, at no charge.')}
      </AppText>
    </View>
  );

  return (
    <View className="gap-2">
      {isPricePending && nothingWaiting ? (
        <AppText variant="caption" className="px-2 text-center text-muted">
          {t('Custom order: a partner visits and sends the price here. The visit is free.')}
        </AppText>
      ) : null}

      {quotes.map((quote) => {
        const isOpen = quote.status === 'PENDING';

        return (
          <ChatCard
            key={quote.id}
            title="The partner’s price"
            state={QUOTE_STATUS_LABEL[quote.status]}
            live={isOpen}
          >
            <QuoteLines items={quote.items} total={quote.totalAmount} />

            {quote.note ? (
              <AppText variant="caption" className="text-muted">
                {`“${quote.note}”`}
              </AppText>
            ) : null}

            {/* Not verified by OTP, so they cannot answer: the backend accepts it by itself. */}
            {isOpen && isTaken && order.canPayOnline === false ? (
              <AppText variant="caption" className="text-warning">
                {`${t('Not verified: the price is accepted automatically at')} ${autoAcceptClock(quote.createdAt)}`}
              </AppText>
            ) : null}

            {isOpen && !isTaken ? (
              <AppText variant="caption" className="text-warning">
                {t('The chat opens once a partner takes the order. You can ask questions and accept then.')}
              </AppText>
            ) : null}

            {canAnswer && isOpen && isTaken && order.canPayOnline !== false ? answer(quote) : null}
          </ChatCard>
        );
      })}
    </View>
  );
}
