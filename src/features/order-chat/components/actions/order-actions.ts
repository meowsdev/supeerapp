import {
  CheckmarkCircle02Icon,
  Calendar03Icon,
  Invoice01Icon,
  Invoice03Icon,
  Link01Icon,
  Location01Icon,
  RepeatIcon,
  Time04Icon,
  UserAdd01Icon,
  Wallet01Icon,
} from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react-native';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { canAskRevision, openRevision } from '../../revision';
import { isRunningHold } from '../../follow-up';
import { canChangeSchedule, scheduleChangeLabel } from '../../schedule-change';
import {
  awaitsArrival,
  extensionKind,
  isDeliverable,
  isQuotationOrder,
  mustArriveBeforePricing,
  workCompleteState,
} from '../../worker-rules';

/** What the + can be asked to do on this order. */
export type OrderActionKey =
  | 'revision'
  | 'schedule'
  | 'followUp'
  | 'invoice'
  | 'arrived'
  | 'quote'
  | 'moreTime'
  | 'extraCharge'
  | 'delivery'
  | 'assign'
  | 'complete';

export type OrderAction = {
  key: OrderActionKey;
  label: string;
  icon: IconSvgElement;
  /** Listed but greyed out, with the line below saying why. */
  isEnabled: boolean;
  hint?: string;
};

const isRunning = (order: ApiOrder) =>
  order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS';

/**
 * The actions of a Partner or a Specialist on the job: master-web's own
 * partner menu, in its order. The menu only asks — the backend still decides
 * what is allowed, so an entry that does not fit the order's state is listed
 * quietly with the reason instead of vanishing.
 */
function workerActions(order: ApiOrder, role: Role): OrderAction[] {
  const actions: OrderAction[] = [];
  const running = isRunning(order);
  const inProgress = order.orderStatus === 'IN_PROGRESS';
  const waitingOnlinePayment =
    order.paymentMode === 'ONLINE' && order.orderStatus !== 'COMPLETED';

  if (awaitsArrival(order) && order.timing) {
    actions.push({
      key: 'arrived',
      label: 'I have arrived, start the work',
      icon: Location01Icon,
      isEnabled: order.timing.canMarkArrived,
      hint: order.timing.canMarkArrived ? undefined : 'It opens 12 hours before the booked time.',
    });
  }

  if (order.isPricePending) {
    const mustArrive = mustArriveBeforePricing(order);
    actions.push({
      key: 'quote',
      label: isQuotationOrder(order) ? 'Quotation' : 'Set the price',
      icon: Invoice01Icon,
      isEnabled: running && !mustArrive,
      hint: mustArrive ? 'Mark that you have arrived first.' : undefined,
    });
  }

  if (extensionKind(order)) {
    actions.push({
      key: 'moreTime',
      label: 'Ask for more time',
      icon: Time04Icon,
      isEnabled: true,
    });
  }

  if (order.serviceKind === 'DIGITAL' && isDeliverable(order)) {
    actions.push({ key: 'delivery', label: 'Send the work link', icon: Link01Icon, isEnabled: true });
  }

  actions.push({
    key: 'extraCharge',
    label: 'Extra charge',
    icon: Wallet01Icon,
    isEnabled: inProgress && !waitingOnlinePayment,
    hint: inProgress ? undefined : 'It can be asked for once the work has started.',
  });

  /*
   * Finishing the job. The owner's rule puts every order action in the + , so
   * what master-web keeps in its status box sits here with the rest; the
   * label says why it cannot be pressed instead of greying out in silence.
   */
  const finish = workCompleteState(order, Boolean(openRevision(order)));
  actions.push({
    key: 'complete',
    label: finish.label,
    icon: CheckmarkCircle02Icon,
    isEnabled: finish.isEnabled,
  });

  /*
   * On hold: move the follow-up with the client. It is the worker's own, not something to ask the office for --
   * a missed follow-up costs them ranking and hands the order to a counselor (owner, 2026-12-08).
   */
  if (isRunningHold(order)) {
    actions.push({
      key: 'followUp',
      label: 'Change the follow-up time',
      icon: Calendar03Icon,
      isEnabled: true,
    });
  }

  // Only a partner picks who of their team does the job.
  if (role === 'PARTNER') {
    actions.push({
      key: 'assign',
      label: 'Assign a worker',
      icon: UserAdd01Icon,
      isEnabled: running,
      hint: running ? undefined : 'Only while the order is running.',
    });
  }

  return actions;
}

/**
 * Every action of one order, for the person looking at it — the owner's rule:
 * the message box's + is the one home of them, and the bars above only tell.
 * An action this person cannot do at all is not listed; one they could do
 * later is listed and quiet, with the reason under it.
 */
export function orderActions(order: ApiOrder, role: Role | null): OrderAction[] {
  const actions: OrderAction[] = [];
  const isClient = role === 'CLIENT';

  if (isClient && order.orderStatus === 'COMPLETED') {
    actions.push({
      key: 'revision',
      label: 'Send for revision',
      icon: RepeatIcon,
      isEnabled: canAskRevision(order),
      hint: canAskRevision(order) ? undefined : 'The warranty on this order has run out.',
    });
  }

  if (role === 'PARTNER' || role === 'SPECIALIST') {
    actions.push(...workerActions(order, role));
  }

  if (canChangeSchedule(order)) {
    actions.push({
      key: 'schedule',
      label: scheduleChangeLabel(order),
      icon: Calendar03Icon,
      isEnabled: true,
    });
  }

  actions.push({
    key: 'invoice',
    label: 'Invoice (PDF)',
    icon: Invoice03Icon,
    isEnabled: order.orderStatus === 'COMPLETED',
    hint: order.orderStatus === 'COMPLETED' ? undefined : 'The invoice is ready once the order is complete.',
  });

  return actions;
}
