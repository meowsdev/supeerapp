import type { ApiOrder } from '@/features/orders/orders.types';
import { dhakaDay, hasFollowUp, isRunningHold } from './follow-up';

const order = (patch: Partial<ApiOrder>): ApiOrder =>
  ({ id: 'o1', referenceCode: 'AB12', orderStatus: 'ACCEPTED', totalPrice: 500, ...patch }) as ApiOrder;

/**
 * Only a *running* order on hold has a follow-up that belongs to the worker. A pending one with no partner is
 * staff's Unassigned hold and is answered on the web, so the app must not offer to move it.
 */
describe('isRunningHold', () => {
  it('is a held order that someone is already working', () => {
    expect(isRunningHold(order({ orderStatus: 'ACCEPTED', isOnHold: true }))).toBe(true);
    expect(isRunningHold(order({ orderStatus: 'IN_PROGRESS', isOnHold: true }))).toBe(true);
  });

  it('is not a running order that is not held', () => {
    expect(isRunningHold(order({ orderStatus: 'IN_PROGRESS', isOnHold: false }))).toBe(false);
    expect(isRunningHold(order({ orderStatus: 'IN_PROGRESS' }))).toBe(false);
  });

  it('is not staff’s Unassigned hold, which has no partner on it', () => {
    expect(isRunningHold(order({ orderStatus: 'PENDING', isOnHold: true }))).toBe(false);
  });

  it('is not a finished or cancelled order', () => {
    expect(isRunningHold(order({ orderStatus: 'COMPLETED', isOnHold: true }))).toBe(false);
    expect(isRunningHold(order({ orderStatus: 'CANCELLED', isOnHold: true }))).toBe(false);
  });
});

describe('hasFollowUp', () => {
  it('needs both a running hold and a time already set', () => {
    expect(hasFollowUp(order({ isOnHold: true, followUpAt: '2027-01-02T04:00:00.000Z' }))).toBe(true);
    expect(hasFollowUp(order({ isOnHold: true }))).toBe(false);
    expect(hasFollowUp(order({ followUpAt: '2027-01-02T04:00:00.000Z' }))).toBe(false);
  });
});

/** The picker works in Dhaka days: 10 PM UTC is already the next day there, and must read as one. */
describe('dhakaDay', () => {
  it('reads an instant as its Dhaka day', () => {
    expect(dhakaDay('2027-01-01T04:00:00.000Z')).toBe('2027-01-01');
    expect(dhakaDay('2027-01-01T22:00:00.000Z')).toBe('2027-01-02');
  });

  it('answers with nothing for a date it cannot read', () => {
    expect(dhakaDay('not a date')).toBe('');
  });
});
