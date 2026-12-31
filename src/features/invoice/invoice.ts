import type { ExtraChargeRequest } from '@/features/order-chat/extra-charge.types';
import { QUOTE_ITEM_TYPE_LABEL, type OrderQuote } from '@/features/order-chat/quote.types';
import type { ApiOrder } from '@/features/orders/orders.types';

/*
 * The receipt of a completed order, built from the order itself. This is master-web's
 * `invoiceFromOrder` (lib/quotation-pdf.ts) ported line for line: the two must agree, or the
 * owner's client gets one paper from the web and a different one from the phone.
 *
 * Nothing is stored. Each time it is asked for, the receipt is built again out of the order as
 * it stands — the accepted price, the approved extra charges, the payments — so it can be made
 * any number of times and always tells the truth.
 */

/** The brand's name and line, as master-web's `lib/brand.ts` has them. Keep the two in step. */
export const BRAND_NAME = 'SupeerApp';
export const BRAND_TAGLINE = 'Fast, Trusted & Chat-Simple Services';

/** One priced line of the receipt. */
export type InvoiceLine = {
  label: string;
  detail: string | null;
  quantity: number;
  unitPrice: number;
  amount: number;
};

/** One approved extra charge, with the lines it added. */
export type InvoiceExtra = {
  at: string;
  lines: InvoiceLine[];
  total: number;
};

export type InvoiceMemo = {
  code: string;
  generatedAt: string;
  completedAt: string | null;
  serviceName: string | null;
  partner: { name: string; phone: string | null; photo: string | null };
  specialistName: string | null;
  client: { name: string; phone: string | null; address: string | null };
  /** The main job: the accepted quotation's lines, or the lines booked with the order. */
  baseLines: InvoiceLine[];
  baseTotal: number;
  /** Approved extra charges, oldest first, each with its own lines. */
  extras: InvoiceExtra[];
  extrasTotal: number;
  /** The order's own total minus base + extras (a price edit, a discount); 0 when they agree. */
  adjustment: number;
  /** The order's total as the backend keeps it: the receipt never computes its own. */
  grandTotal: number;
  advances: { at: string; method: string; amount: number }[];
  /** Paid when the job was completed (the rest of the bill after the advances). */
  paidAtCompletion: number;
  paymentMode: string | null;
  tip: number;
  due: number;
};

const toNumber = (value: string | number | null | undefined) => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
};

const sumOf = (lines: InvoiceLine[]) => lines.reduce((sum, line) => sum + line.amount, 0);

const phoneOf = (user: { mobileNumber?: string | null } | null | undefined) =>
  user?.mobileNumber || null;

/**
 * The lines of the main job, in master-web's own order: the accepted price if one was accepted —
 * even when every line of it was optional and nothing is left — otherwise the lines booked with
 * the order, and failing both a single line at what the order was priced at.
 */
function baseLinesOf(order: ApiOrder, quotes: OrderQuote[], serviceName: string | null): InvoiceLine[] {
  const accepted = [...quotes].reverse().find((quote) => quote.status === 'ACCEPTED');

  const lines: InvoiceLine[] = accepted
    ? accepted.items
        .filter((item) => !item.isOptional)
        .map((item) => ({
          label: item.label,
          detail: item.purpose || (item.type ? QUOTE_ITEM_TYPE_LABEL[item.type] : null),
          quantity: toNumber(item.quantity ?? 1) || 1,
          unitPrice: toNumber(item.unitPrice ?? item.amount),
          amount: toNumber(item.amount),
        }))
    : (order.bookingDetail?.priceBreakdown ?? []).map((line) => {
        const quantity = toNumber(line.count) || 1;
        const amount = toNumber(line.amount);
        // The backend writes the rate beside the total; an older line without one is the total split.
        return {
          label: line.label,
          detail: null,
          quantity,
          unitPrice: line.unitPrice == null ? amount / quantity : toNumber(line.unitPrice),
          amount,
        };
      });
  if (lines.length > 0) return lines;

  const price = toNumber(order.originalPrice ?? order.totalPrice);
  return [{ label: serviceName || 'Service', detail: null, quantity: 1, unitPrice: price, amount: price }];
}

/** A completed order as a receipt. `quotes` and `extraCharges` are the lists the app already loads. */
export function invoiceFromOrder(
  order: ApiOrder,
  quotes: OrderQuote[],
  extraCharges: ExtraChargeRequest[]
): InvoiceMemo {
  const serviceName = order.bookingDetail?.subServiceName || order.service?.name || null;
  const baseLines = baseLinesOf(order, quotes, serviceName);

  const extras: InvoiceExtra[] = extraCharges
    .filter((request) => request.status === 'APPROVED')
    .sort((first, second) => first.createdAt.localeCompare(second.createdAt))
    .map((request) => ({
      at: request.createdAt,
      lines: (request.items ?? []).map((item) => ({
        label: item.label,
        detail: null,
        quantity: 1,
        unitPrice: toNumber(item.amount),
        amount: toNumber(item.amount),
      })),
      total: toNumber(request.totalAmount),
    }));

  const baseTotal = sumOf(baseLines);
  const extrasTotal = extras.reduce((sum, extra) => sum + extra.total, 0);
  const grandTotal = toNumber(order.totalPrice);
  // Rounded to paisa so floating point never shows a ৳0 adjustment.
  const adjustment = Math.round((grandTotal - baseTotal - extrasTotal) * 100) / 100;

  const advances = (order.advancePayments ?? []).map((payment) => ({
    at: payment.createdAt,
    method: payment.method,
    amount: toNumber(payment.amount),
  }));
  const advancesTotal = advances.reduce((sum, advance) => sum + advance.amount, 0);
  // The backend records the whole bill as paid at settlement (advances included), so only the rest is new money.
  const paidAtCompletion = Math.max(
    0,
    Math.round((toNumber(order.serviceAmountPaid) - advancesTotal) * 100) / 100
  );

  return {
    code: `#${order.referenceCode}`,
    generatedAt: new Date().toISOString(),
    completedAt: order.completedAt ?? null,
    serviceName,
    partner: {
      name:
        order.partner?.companyName ||
        order.partner?.user?.name ||
        order.partner?.user?.username ||
        'Service partner',
      phone: phoneOf(order.partner?.user),
      photo: order.partner?.user?.profilePhoto ?? null,
    },
    specialistName: order.specialist?.user?.name || order.specialist?.user?.username || null,
    client: {
      name: order.client?.user?.name || order.client?.user?.username || 'Client',
      phone: phoneOf(order.client?.user),
      address: order.bookingDetail?.addressDetail ?? null,
    },
    baseLines,
    baseTotal,
    extras,
    extrasTotal,
    adjustment,
    grandTotal,
    advances,
    paidAtCompletion,
    paymentMode: order.paymentMode ?? null,
    tip: toNumber(order.tipAmount),
    due: toNumber(order.dueAmount),
  };
}
