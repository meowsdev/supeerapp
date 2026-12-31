import { sameSlotCount, type OrderSummary } from './orders.types';

const row = (patch: Partial<OrderSummary>): OrderSummary =>
  ({
    id: 'x',
    code: 'AB12',
    title: 'Fan repair',
    status: 'ACCEPTED',
    group: null,
    mark: 'ACTIVE',
    amount: 500,
    scheduledAt: '2027-01-05',
    timeSlot: '08:00 AM - 10:00 AM',
    finishedAt: null,
    counterpartName: 'Rahim',
    counterpartUsername: 'rahim',
    dueAmount: 0,
    hasDue: false,
    isPayable: false,
    deadlineAt: null,
    isLate: false,
    offer: null,
    ...patch,
  }) as OrderSummary;

/**
 * The warning before a worker accepts an offer. It never blocks: a team can take several at once. It must count
 * only the jobs that really clash — same day, same window, and already theirs.
 */
describe('sameSlotCount', () => {
  const offered = row({ id: 'offered', status: 'PENDING' });

  it('counts a running job booked for the same day and window', () => {
    expect(sameSlotCount(offered, [offered, row({ id: 'a' })])).toBe(1);
  });

  it('never counts the order being looked at', () => {
    expect(sameSlotCount(offered, [offered])).toBe(0);
  });

  it('ignores another day and another window', () => {
    const otherDay = row({ id: 'b', scheduledAt: '2027-01-06' });
    const otherSlot = row({ id: 'c', timeSlot: '10:00 AM - 12:00 PM' });
    expect(sameSlotCount(offered, [otherDay, otherSlot])).toBe(0);
  });

  it('ignores jobs that are not running — another offer, or one already finished', () => {
    const alsoOffered = row({ id: 'd', status: 'PENDING' });
    const done = row({ id: 'e', status: 'COMPLETED' });
    expect(sameSlotCount(offered, [alsoOffered, done])).toBe(0);
  });

  it('counts several of them', () => {
    expect(
      sameSlotCount(offered, [row({ id: 'a' }), row({ id: 'b', status: 'IN_PROGRESS' })])
    ).toBe(2);
  });

  it('warns about nothing when this job has no visit booked', () => {
    const digital = row({ id: 'digital', scheduledAt: null, timeSlot: null });
    expect(sameSlotCount(digital, [row({ id: 'a' })])).toBe(0);
  });
});
