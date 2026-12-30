import { useState } from 'react';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { OrderStatusButton } from './OrderStatusButton';
import { StatusChangeSheet } from './StatusChangeSheet';
import { StatusMenuSheet } from './StatusMenuSheet';
import { currentLook, statusMoves, type StatusMove } from './order-status-moves';

/**
 * The header's status box and everything behind it: where this person may
 * move the order, and the form of the move they picked. The two sheets live
 * here with it — each is a modal, so it rises above the whole screen from
 * wherever it sits — which leaves the chat screen with one tag to place.
 */
export function OrderStatusHost({
  order,
  role,
  viewerId,
}: {
  order: ApiOrder;
  role: Role | null;
  viewerId?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [move, setMove] = useState<StatusMove | null>(null);
  const moves = statusMoves(order, role, viewerId);

  return (
    <>
      <OrderStatusButton
        look={currentLook(order)}
        canChange={moves.length > 0}
        onPress={() => setMenuOpen(true)}
      />

      <StatusMenuSheet
        open={menuOpen}
        moves={moves}
        onClose={() => setMenuOpen(false)}
        onPick={(picked) => {
          setMenuOpen(false);
          setMove(picked);
        }}
      />

      <StatusChangeSheet orderId={order.id} move={move} onClose={() => setMove(null)} />
    </>
  );
}
