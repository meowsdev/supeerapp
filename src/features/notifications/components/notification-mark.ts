import {
  CreditCardIcon,
  InformationCircleIcon,
  MoneyBag02Icon,
  PackageIcon,
  Task01Icon,
  UserCheck01Icon,
} from '@hugeicons/core-free-icons';
import type { NotificationType } from '../notifications.types';

/**
 * The mark on a row says what the news is about, so the list can be skimmed
 * without reading it. It replaced a coloured letter taken from the order's
 * reference code, which told the reader nothing (owner, 2026-12-31).
 *
 * A kind the backend adds later needs no change here: it gets the plain
 * information mark until someone gives it one of its own.
 */
const MARKS = {
  ORDER: PackageIcon,
  PAYMENT: CreditCardIcon,
  WITHDRAWAL: MoneyBag02Icon,
  STATUS_REQUEST: Task01Icon,
  KYC: UserCheck01Icon,
  INFO: InformationCircleIcon,
} as const;

export function notificationMark(type: NotificationType) {
  return MARKS[type as keyof typeof MARKS] ?? MARKS.INFO;
}
