import { latestProof } from './useManualPayment';
import type { ManualPaymentStatus, MyManualPayment } from '../payment.types';

const proof = (
  over: Partial<MyManualPayment> & { status: ManualPaymentStatus }
): MyManualPayment => ({
  id: 'p1',
  purpose: 'ORDER_COMPLETION',
  orderId: 'o1',
  amount: 600,
  tipAmount: 0,
  transactionId: 'TRX1',
  screenshotUrl: '/uploads/x.png',
  reviewNote: null,
  createdAt: '2026-12-31T10:00:00.000Z',
  reviewedAt: null,
  ...over,
});

/*
 * This picks the payment a screen reads to decide whether to ask for money again. Getting it wrong is how
 * the same bill was payable twice (owner, 2026-12-31): a manual bKash payment leaves the due at its full
 * amount until the office confirms it, so "is one already being checked" is the only thing standing between
 * a client and paying twice.
 */
describe('latestProof', () => {
  it('finds the one for this order and this purpose', () => {
    const payments = [
      proof({ id: 'other-order', orderId: 'o2', status: 'PENDING' }),
      proof({ id: 'other-purpose', purpose: 'ORDER_ADVANCE', status: 'PENDING' }),
      proof({ id: 'mine', status: 'PENDING' }),
    ];
    expect(latestProof(payments, 'ORDER_COMPLETION', 'o1')?.id).toBe('mine');
  });

  it("does not mistake another order's payment for this one", () => {
    const payments = [proof({ orderId: 'o2', status: 'PENDING' })];
    expect(latestProof(payments, 'ORDER_COMPLETION', 'o1')).toBeUndefined();
  });

  it('with no order asked for, finds only a payment that belongs to no order', () => {
    const payments = [proof({ id: 'on-order', status: 'PENDING' }), proof({ id: 'standalone', orderId: null, status: 'PENDING' })];
    expect(latestProof(payments, 'ORDER_COMPLETION')?.id).toBe('standalone');
  });

  it('takes the first of the list, which is the newest the backend sends', () => {
    const payments = [proof({ id: 'newest', status: 'PENDING' }), proof({ id: 'older', status: 'REJECTED' })];
    expect(latestProof(payments, 'ORDER_COMPLETION', 'o1')?.id).toBe('newest');
  });

  it('answers nothing when the person has paid nothing yet', () => {
    expect(latestProof(undefined, 'ORDER_COMPLETION', 'o1')).toBeUndefined();
    expect(latestProof([], 'ORDER_COMPLETION', 'o1')).toBeUndefined();
  });
});
