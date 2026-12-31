/*
 * What a payment method is called on screen, written once — master-web's
 * `lib/payment-labels.ts`, for the same reason it was written there. Three
 * files in this app carried a copy and they did not agree: the receipt said
 * "Cash" while the chat card for the same order said "cash".
 *
 * Two vocabularies, because they answer two different questions:
 *  - PAYMENT_METHOD_LABEL: the method's own name ("bKash"), for a row that
 *    already says the money was paid.
 *  - SETTLEMENT_METHOD_LABEL: how the whole order was settled
 *    ("Online (bKash)"), where cash and online stand side by side and the
 *    line has to say which it was.
 *
 * A method the backend sends that is not here falls through to the backend's
 * own word, which is what every caller did before.
 */

/** The method's own name. */
export const PAYMENT_METHOD_LABEL = {
  CASH: 'Cash',
  ONLINE: 'Online',
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  CARD: 'Card',
} as const satisfies Record<string, string>;

export type PaymentMethodKey = keyof typeof PAYMENT_METHOD_LABEL;

/** How the order was settled: the online methods carry the word "Online", so cash and online read apart. */
export const SETTLEMENT_METHOD_LABEL: Record<string, string> = {
  CASH: PAYMENT_METHOD_LABEL.CASH,
  ONLINE: PAYMENT_METHOD_LABEL.ONLINE,
  BKASH: `Online (${PAYMENT_METHOD_LABEL.BKASH})`,
  NAGAD: `Online (${PAYMENT_METHOD_LABEL.NAGAD})`,
  CARD: `Online (${PAYMENT_METHOD_LABEL.CARD})`,
};

/** One method's name, falling back to the backend's own word. */
export const paymentMethodLabel = (method: string | null | undefined): string =>
  method ? (PAYMENT_METHOD_LABEL[method.toUpperCase() as PaymentMethodKey] ?? method) : '';
