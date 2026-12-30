/** What the platform owes a worker, or the worker owes the platform. */
export type WalletSummary = {
  /** Above 0: the platform owes them. Below 0: they owe it, the same figure as `dueAmount`. */
  walletBalance: number;
  /** What they owe the platform (commission on cash jobs); 0 when nothing is due. */
  dueAmount: number;
  /** A company employee (Permanent) is never blocked for a due. */
  isCompanyEmployee?: boolean;
};

/** Where a withdrawal is sent, and where its request has got to. */
export type PayoutMethod = 'BKASH' | 'NAGAD' | 'BANK';
export type WithdrawalStatus = 'PENDING' | 'PAID' | 'REJECTED' | 'CANCELLED';

export const PAYOUT_METHOD_LABEL: Record<PayoutMethod, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  BANK: 'Bank',
};

export const WITHDRAWAL_STATUS_LABEL: Record<WithdrawalStatus, string> = {
  PENDING: 'Waiting',
  PAID: 'Paid',
  REJECTED: 'Rejected',
  CANCELLED: 'Taken back',
};

/** The balance card inside GET /partner-wallet/me/earnings. */
export type WalletCard = {
  balance: number;
  availableForWithdrawal: number;
  /** Online credits still inside their job's revision period. */
  pendingClearance: number;
  /** Asked for and held, waiting for an admin to send it. */
  pendingWithdrawal: number;
  withdrawn: number;
  minWithdrawal: number;
  clearanceDays: number;
  /** Everything that is theirs now, held money included. */
  totalBalance?: number;
  /** When the held money frees up, earliest first. */
  upcomingClearances?: { amount: number; availableAt: string }[];
};

/** One finished job's money: bill − parts − commission + tip. */
export type EarningRow = {
  orderId: string;
  referenceCode: string;
  serviceName: string;
  completedAt: string;
  billed: number;
  commission: number;
  commissionRate: number;
  tip: number;
  costs?: number;
  net: number;
  paymentMode: 'CASH' | 'ONLINE';
};

/** One of the last six months, oldest first; month is "YYYY-MM". */
export type EarningMonth = {
  month: string;
  orders: number;
  billed: number;
  commission: number;
  tips: number;
  costs?: number;
  net: number;
};

/** GET /partner-wallet/me/earnings. */
export type PartnerEarnings = {
  summary: {
    netIncome: number;
    thisMonth: number;
    lastMonth: number;
    completedOrders: number;
    averageOrderValue: number;
    tips: number;
    commissionPaid: number;
    costsTotal?: number;
    cashIncome: number;
    onlineIncome: number;
    expectedEarnings: number;
    activeOrders: number;
    dueAmount: number;
  };
  wallet: WalletCard;
  monthly: EarningMonth[];
  transactions: EarningRow[];
};

/** One withdrawal request of this worker's own. */
export type WithdrawalRequest = {
  id: string;
  amount: number | string;
  method: PayoutMethod;
  accountNumber: string;
  accountName: string;
  bankName: string | null;
  branchName: string | null;
  status: WithdrawalStatus;
  transactionRef: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

/** What a new withdrawal request carries. */
export type NewWithdrawal = {
  amount: number;
  method: PayoutMethod;
  accountNumber: string;
  accountName: string;
  bankName?: string;
  branchName?: string;
};
