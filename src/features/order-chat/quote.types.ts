/** The backend's `QuoteStatus` (prisma/schema.prisma), as a sent price can stand. */
export type QuoteStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REPLACED';

/** What one line of a sent price is for. Old quotes carry only a label and an amount. */
export type QuoteItemType = 'PARTS' | 'TOOLS' | 'LABOUR' | 'OTHER';

export const QUOTE_ITEM_TYPE_LABEL: Record<QuoteItemType, string> = {
  PARTS: 'Parts',
  TOOLS: 'Tools',
  LABOUR: 'Labour',
  OTHER: 'Other',
};

/** One line of a price a partner sent, exactly as the backend answers. */
export type OrderQuoteItem = {
  label: string;
  amount: string | number;
  type?: QuoteItemType | null;
  purpose?: string | null;
  quantity?: number | null;
  unitPrice?: string | number | null;
  /** Listed but not counted in the total: it may not be needed. */
  isOptional?: boolean | null;
};

/** One price sent for a custom order (`GET /orders/:id/quotes`). */
export type OrderQuote = {
  id: string;
  orderId: string;
  requestedById: string;
  items: OrderQuoteItem[];
  totalAmount: string | number;
  note?: string | null;
  status: QuoteStatus;
  respondedAt?: string | null;
  createdAt: string;
};

/** What the status pill on a quote card says to the client. */
export const QUOTE_STATUS_LABEL: Record<QuoteStatus, string> = {
  PENDING: 'Waiting for your answer',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  REPLACED: 'Replaced by a new price',
};

/** One line as the worker writes it: what it is, what it costs, and whether it is a maybe. */
export type NewQuoteItem = {
  label: string;
  amount: number;
  type?: QuoteItemType;
  purpose?: string;
  isOptional?: boolean;
};

/** A price being sent (`POST /orders/:id/quotes`). */
export type NewOrderQuote = {
  items: NewQuoteItem[];
  note?: string;
  /** Digital work only: the delivery day this price is for, YYYY-MM-DD. */
  deadline?: string;
  /** Digital work only: how many free revision rounds the price includes. */
  freeRevisions?: number;
};
