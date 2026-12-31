import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { claimWaitingFor } from '../../expense-claim.types';
import { useExpenseClaims } from '../../hooks/useExpenseClaims';
import { FixCostsSheet } from '../actions/FixCostsSheet';
import { ReviewCostsSheet } from '../actions/ReviewCostsSheet';
import { ChatCard } from './ChatCard';
import { ClaimSummary } from './ClaimSummary';

/**
 * What the costs are measured against. A cancelled order's costs come out of
 * the cash the client actually paid — the commission was taken on that — not
 * out of a bill that may be ৳0 on a custom order cancelled before its price
 * was set (master-web's own rule).
 */
function billOf(order: ApiOrder): number {
  if (order.orderStatus === 'CANCELLED') return Number(order.cancelPaidAmount ?? 0);
  return Number(order.totalPrice ?? 0);
}

/**
 * The parts and costs of a finished job, on the order's own chat — master-web's
 * `ExpenseClaimsCard` for the two roles this app has. **The client never sees
 * it**: what a worker spent is between them and the office.
 *
 * The costs themselves are written in the Work Complete or Revision Done form,
 * never here. This card follows them afterwards, which is the part the app was
 * missing: where the claim stands, what an admin allowed, what that did to the
 * commission — and the one move the person looking is being waited on for.
 *
 * - **Partner**: checks a specialist's costs, or costs an admin sent back, and
 *   passes them on or returns them.
 * - **Specialist**: fixes what the partner sent back.
 */
export function ExpenseClaimsCard({ order, role }: { order: ApiOrder; role: Role | null }) {
  const isWorker = role === 'PARTNER' || role === 'SPECIALIST';
  const { claims, accept, sendBack, fixAndSend, isBusy } = useExpenseClaims(order.id, isWorker);
  const [isOpen, setIsOpen] = useState(false);

  if (!isWorker || claims.length === 0) return null;

  const waiting = claimWaitingFor(claims, role);
  const bill = billOf(order);
  const close = () => setIsOpen(false);

  return (
    <>
      <ChatCard title="Parts / costs" live={Boolean(waiting)}>
        <View className="gap-3">
          {claims.map((claim) => (
            <View key={claim.id} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
              <ClaimSummary claim={claim} />
            </View>
          ))}
        </View>

        {waiting ? (
          <View className="pt-1">
            <Button
              label={role === 'PARTNER' ? 'Review' : 'Fix it and send again'}
              variant="outline"
              size="xs"
              fullWidth={false}
              onPress={() => setIsOpen(true)}
            />
          </View>
        ) : null}
      </ChatCard>

      {waiting && isOpen && role === 'PARTNER' ? (
        <ReviewCostsSheet
          // A claim that comes back is a fresh form with its new amounts.
          key={`${waiting.id}-${(waiting.history ?? []).length}`}
          open
          claim={waiting}
          bill={bill}
          isBusy={isBusy}
          onClose={close}
          onAccept={(items, note) =>
            accept.mutate({ claimId: waiting.id, items, note }, { onSuccess: close })
          }
          onSendBack={(note) => sendBack.mutate({ claimId: waiting.id, note }, { onSuccess: close })}
        />
      ) : null}

      {waiting && isOpen && role === 'SPECIALIST' ? (
        <FixCostsSheet
          key={`${waiting.id}-${(waiting.history ?? []).length}`}
          open
          claim={waiting}
          bill={bill}
          isBusy={isBusy}
          onClose={close}
          onSend={(items) => fixAndSend.mutate({ claimId: waiting.id, items }, { onSuccess: close })}
        />
      ) : null}
    </>
  );
}
