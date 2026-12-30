import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';

/**
 * Where the order can go from the status box, for the three roles the app
 * has. Master-web's `OrderStatusBox`, with the office's own moves left out:
 * nobody in the app is an admin, so no status is ever changed outright — the
 * client and the worker send a request and staff approve it.
 */

/** What the box says it is now, and the colour of its dot. */
export type StatusLook = { label: string; dot: string };

export const STATUS_LOOK: Record<string, StatusLook> = {
  PENDING: { label: 'Pending', dot: 'bg-warning' },
  ACCEPTED: { label: 'Active', dot: 'bg-primary' },
  IN_PROGRESS: { label: 'Active', dot: 'bg-primary' },
  COMPLETED: { label: 'Complete', dot: 'bg-ink' },
  CANCELLED: { label: 'Cancel', dot: 'bg-danger' },
  DISPUTED: { label: 'Hold', dot: 'bg-warning' },
  HOLD: { label: 'Hold', dot: 'bg-warning' },
  REVISION: { label: 'Revision', dot: 'bg-warning' },
};

const isRunning = (order: ApiOrder) =>
  order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS';

const isHeld = (order: ApiOrder) => Boolean(order.isOnHold) || order.orderStatus === 'DISPUTED';

const hasOpenRevision = (order: ApiOrder) =>
  Boolean(order.revisions?.some((revision) => !revision.completedAt));

/** Complete means the money is settled: still owing, the box reads Active. */
const isAwaitingPayment = (order: ApiOrder) =>
  order.orderStatus === 'COMPLETED' && Number(order.dueAmount ?? 0) > 0;

/** What the pill shows right now. */
export function currentLook(order: ApiOrder): StatusLook {
  if (isHeld(order)) return STATUS_LOOK.HOLD;
  if (hasOpenRevision(order)) return STATUS_LOOK.REVISION;
  if (isAwaitingPayment(order)) return STATUS_LOOK.IN_PROGRESS;
  return STATUS_LOOK[order.orderStatus] ?? STATUS_LOOK.PENDING;
}

/** One line of the menu, and what it sends. */
export type StatusMove = {
  key: string;
  label: string;
  dot: string;
  /** The body of `PATCH /orders/:id/status-change`, bar the reason. */
  change: { status?: 'CANCELLED'; onHold?: boolean };
  /** Shown before it is sent: what this cannot undo. */
  warning?: string;
  /** Nothing changes until staff approve it — which is every move the app offers. */
  needsApproval: boolean;
  /** Holding a running order also asks when to follow the client up. */
  asksFollowUp?: boolean;
  /** Hold or cancel by the worker also asks whether the client already paid. */
  asksPaid?: boolean;
  isEnabled: boolean;
};

/**
 * The moves this person may make on this order. A client may ask to cancel
 * while it is still open; the partner or specialist on it may hold, resume or
 * ask to cancel while it runs. One request at a time, as on the web.
 */
export function statusMoves(order: ApiOrder, role: Role | null, viewerId?: string): StatusMove[] {
  const running = isRunning(order);
  const held = isHeld(order);
  const inRevision = hasOpenRevision(order);
  const paid = Boolean(order.paymentStatus) && order.paymentStatus !== 'UNPAID';
  // One waiting request at a time: the web guards the same way.
  const free = (order.statusRequests?.length ?? 0) === 0;

  const isWorkerOnOrder =
    (role === 'PARTNER' || role === 'SPECIALIST') &&
    Boolean(viewerId) &&
    (order.partner?.user?.id === viewerId || order.specialist?.user?.id === viewerId);

  if (isWorkerOnOrder && running) {
    const moves: StatusMove[] = [];

    moves.push(
      held
        ? {
            key: 'resume',
            label: 'Resume',
            dot: STATUS_LOOK.IN_PROGRESS.dot,
            change: { onHold: false },
            needsApproval: false,
            isEnabled: true,
          }
        : {
            key: 'hold',
            label: 'Hold (needs an admin’s approval)',
            dot: STATUS_LOOK.HOLD.dot,
            change: { onHold: true },
            needsApproval: true,
            asksFollowUp: true,
            asksPaid: true,
            isEnabled: free,
          }
    );

    // A revision is not cancelled: it is finished with Revision Done.
    if (!inRevision) {
      moves.push({
        key: 'worker-cancel',
        label: 'Cancel (needs an admin’s approval)',
        dot: STATUS_LOOK.CANCELLED.dot,
        change: { status: 'CANCELLED' },
        warning: paid
          ? 'The client has paid; cancelling does not refund it on its own.'
          : 'After Cancel the order cannot move to any other status.',
        needsApproval: true,
        asksPaid: true,
        isEnabled: free,
      });
    }

    return moves;
  }

  /*
   * The client's own cancel request (owner, 2026-12-10): while the order is
   * still open — placed and waiting for a partner, or running — and not in a
   * revision. They are asked why and nothing else; money is settled by
   * whoever approves it.
   */
  if (role === 'CLIENT' && !inRevision && (running || order.orderStatus === 'PENDING')) {
    return [
      {
        key: 'client-cancel',
        label: 'Ask to cancel the order',
        dot: STATUS_LOOK.CANCELLED.dot,
        change: { status: 'CANCELLED' },
        warning: paid
          ? 'You have paid; a cancellation does not refund it on its own, the team will contact you.'
          : undefined,
        needsApproval: true,
        isEnabled: free,
      },
    ];
  }

  return [];
}
