import type { ApiOrder } from '@/features/orders/orders.types';
import { useWorkerActions } from '../../hooks/useWorkerActions';
import { openRevision } from '../../revision';
import { extensionKind } from '../../worker-rules';
import { AskMoreTimeSheet } from './AskMoreTimeSheet';
import { AssignSpecialistSheet } from './AssignSpecialistSheet';
import { ExtraChargeSheet } from './ExtraChargeSheet';
import { FinishRevisionSheet } from './FinishRevisionSheet';
import { WorkCompleteSheet } from './WorkCompleteSheet';
import { SendDeliverySheet } from './SendDeliverySheet';
import { SendQuoteSheet } from './SendQuoteSheet';
import type { OrderActionKey } from './order-actions';

/**
 * The sheets behind a worker's own actions, and the one action that needs no
 * sheet at all ("I have arrived" fires the moment it is picked). Keeping them
 * together means the chat screen never learns what any of them does.
 */
export function WorkerSheets({
  order,
  action,
  onClose,
}: {
  order: ApiOrder;
  action: OrderActionKey | null;
  onClose: () => void;
}) {
  const worker = useWorkerActions(order.id);
  const kind = extensionKind(order) ?? 'WORK';
  // A job that came back is finished as a revision, with its own two questions.
  const inRevision = Boolean(openRevision(order));

  return (
    <>
      <SendQuoteSheet
        open={action === 'quote'}
        order={order}
        sending={worker.sendQuote.isPending}
        onClose={onClose}
        onSend={(body) => worker.sendQuote.mutate(body, { onSuccess: onClose })}
      />

      <AskMoreTimeSheet
        open={action === 'moreTime'}
        kind={kind}
        sending={worker.askMoreTime.isPending}
        onClose={onClose}
        onSend={(body) => worker.askMoreTime.mutate(body, { onSuccess: onClose })}
      />

      <ExtraChargeSheet
        open={action === 'extraCharge'}
        sending={worker.askExtraCharge.isPending}
        onClose={onClose}
        onSend={(items) => worker.askExtraCharge.mutate(items, { onSuccess: onClose })}
      />

      <SendDeliverySheet
        open={action === 'delivery'}
        sending={worker.sendDelivery.isPending}
        onClose={onClose}
        onSend={(body) => worker.sendDelivery.mutate(body, { onSuccess: onClose })}
      />

      <WorkCompleteSheet
        open={action === 'complete' && !inRevision}
        order={order}
        sending={worker.complete.isPending}
        onClose={onClose}
        onSend={(body) => worker.complete.mutate(body, { onSuccess: onClose })}
      />

      <FinishRevisionSheet
        open={action === 'complete' && inRevision}
        hasMoneyToSettle={Number(order.dueAmount ?? 0) > 0}
        sending={worker.finishRevision.isPending}
        onClose={onClose}
        onSend={(body) => worker.finishRevision.mutate(body, { onSuccess: onClose })}
      />

      <AssignSpecialistSheet
        open={action === 'assign'}
        orderId={order.id}
        assignedUserId={order.specialist?.userId}
        onClose={onClose}
      />
    </>
  );
}

/** "I have arrived" has no sheet: picking it is the whole action. */
export function useMarkArrived(orderId: string) {
  return useWorkerActions(orderId).markArrived;
}
