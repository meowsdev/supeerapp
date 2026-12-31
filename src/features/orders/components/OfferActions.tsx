import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { PayDueSheet } from '@/features/earnings/components/PayDueSheet';
import { useWallet } from '@/features/earnings/hooks/useWallet';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useMyOrders } from '../hooks/useMyOrders';
import { useOfferActions } from '../hooks/useOfferActions';
import { sameSlotCount, type OrderOffer, type OrderSummary } from '../orders.types';
import { OfferCountdown } from './OfferCountdown';

/**
 * Accept or Decline, under an order that is only offered. The same order went
 * to several workers at once: Accept takes it if nobody was faster (the
 * backend decides), and Decline turns down this person's own offer only, so
 * the order stays open for the rest.
 *
 * It lives on the row, not in the chat: until the order is theirs the backend
 * does not let them open it.
 *
 * An unpaid due blocks new work — the backend refuses the accept anyway — so
 * Accept becomes "Pay due" until the wallet is clear.
 */
export function OfferActions({ order, offer }: { order: OrderSummary; offer: OrderOffer }) {
  const t = useT();
  const { accept, decline, isBusy } = useOfferActions(order.id);
  const { dueAmount, isCompanyEmployee } = useWallet();
  const [payOpen, setPayOpen] = useState(false);
  // The very list this row came from, so counting the clashes costs no request of its own.
  const { data: myOrders } = useMyOrders();
  const clashes = sameSlotCount(order, myOrders ?? []);
  // A company employee is never blocked for a due (docs/permanent-partners.md).
  const blocked = dueAmount > 0 && !isCompanyEmployee;

  return (
    <View className="gap-2 border-t border-field px-3 py-3">
      {offer.isReassign ? (
        <AppText variant="caption" className="rounded-lg bg-warning-soft px-2.5 py-1.5 text-warning">
          {t(
            'The last worker did not arrive in time, so an admin is giving you this order. Accept and the arrival clock starts now.'
          )}
        </AppText>
      ) : null}

      {clashes > 0 ? (
        <AppText variant="caption" className="rounded-lg bg-warning-soft px-2.5 py-1.5 text-warning">
          {`${t('You already have')} ${clashes} ${t(
            'more orders on this day at this time. You can still take it, but you have to reach each one on time, or every one of them counts as late.'
          )}`}
        </AppText>
      ) : null}

      {blocked ? (
        <AppText variant="caption" className="text-danger">
          {`${t('Pay the earlier due first, then you can accept this order.')} ${formatAmount(dueAmount)}`}
        </AppText>
      ) : null}

      <View className="flex-row items-center gap-2">
        {blocked ? (
          <Button
            label={`${t('Pay due')} ${formatAmount(dueAmount)}`}
            variant="ink"
            size="xs"
            disabled={isBusy}
            onPress={() => setPayOpen(true)}
            fullWidth={false}
          />
        ) : (
          <Button
            label={t('Accept')}
            variant="primary"
            size="xs"
            loading={accept.isPending}
            disabled={isBusy}
            onPress={() => accept.mutate()}
            fullWidth={false}
          />
        )}

        <Button
          label={t('Decline')}
          variant="outline"
          size="xs"
          loading={decline.isPending}
          disabled={isBusy}
          onPress={() => decline.mutate()}
          fullWidth={false}
        />

        <OfferCountdown expiresAt={offer.expiresAt} />
      </View>

      <PayDueSheet open={payOpen} dueAmount={dueAmount} onClose={() => setPayOpen(false)} />
    </View>
  );
}
