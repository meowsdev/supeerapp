import { claimWaitingFor, wasReturnedByAdmin, type ExpenseClaim } from './expense-claim.types';

const claim = (patch: Partial<ExpenseClaim>): ExpenseClaim => ({
  id: 'c1',
  orderId: 'o1',
  items: [{ label: 'Pipe', amount: 200 }],
  claimedTotal: 200,
  status: 'PENDING',
  createdAt: '2027-01-01T10:00:00.000Z',
  ...patch,
});

/**
 * Who a claim is waiting on decides which of the two forms opens, so it is the one rule worth guarding:
 * the partner answers PARTNER_REVIEW, the specialist answers RETURNED_TO_SPECIALIST, and neither of them
 * answers a claim that is with an admin.
 */
describe('claimWaitingFor', () => {
  it('gives the partner the claim that is with them', () => {
    const waiting = claim({ status: 'PARTNER_REVIEW' });
    expect(claimWaitingFor([waiting], 'PARTNER')).toBe(waiting);
  });

  it('gives the specialist only what was sent back to them', () => {
    const sentBack = claim({ status: 'RETURNED_TO_SPECIALIST' });
    expect(claimWaitingFor([sentBack], 'SPECIALIST')).toBe(sentBack);
    expect(claimWaitingFor([sentBack], 'PARTNER')).toBeUndefined();
  });

  it('asks neither of them about a claim that is with an admin', () => {
    const withAdmin = claim({ status: 'PENDING' });
    expect(claimWaitingFor([withAdmin], 'PARTNER')).toBeUndefined();
    expect(claimWaitingFor([withAdmin], 'SPECIALIST')).toBeUndefined();
  });

  it('asks nobody about an approved claim', () => {
    const done = claim({ status: 'APPROVED', approvedTotal: 180 });
    expect(claimWaitingFor([done], 'PARTNER')).toBeUndefined();
    expect(claimWaitingFor([done], 'SPECIALIST')).toBeUndefined();
  });

  it('picks the one waiting out of several claims', () => {
    const done = claim({ id: 'done', status: 'APPROVED' });
    const mine = claim({ id: 'mine', status: 'PARTNER_REVIEW' });
    expect(claimWaitingFor([done, mine], 'PARTNER')).toBe(mine);
  });
});

/** A claim an admin sent back is filled in with the admin's own amounts, so the form has to know. */
describe('wasReturnedByAdmin', () => {
  it('is true when the last step was an admin sending it back', () => {
    expect(
      wasReturnedByAdmin(
        claim({
          status: 'PARTNER_REVIEW',
          history: [
            { action: 'SUBMITTED', byRole: 'PARTNER', items: [], total: 200, note: null, at: 'a' },
            { action: 'ADMIN_RETURNED', byRole: 'ADMIN', items: [], total: 150, note: 'Too high', at: 'b' },
          ],
        })
      )
    ).toBe(true);
  });

  it('is false for a specialist’s fresh claim', () => {
    expect(
      wasReturnedByAdmin(
        claim({
          status: 'PARTNER_REVIEW',
          isFromSpecialist: true,
          history: [
            { action: 'SUBMITTED', byRole: 'SPECIALIST', items: [], total: 200, note: null, at: 'a' },
          ],
        })
      )
    ).toBe(false);
  });

  it('is false when there is no history at all', () => {
    expect(wasReturnedByAdmin(claim({ status: 'PARTNER_REVIEW' }))).toBe(false);
  });
});
