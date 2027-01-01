import { can, permissionsFor } from './permissions';

describe('can', () => {
  it('gives a signed-out person nothing', () => {
    expect(permissionsFor(null)).toEqual([]);
    expect(can(null, 'chat.use')).toBe(false);
  });

  it('keeps ordering a client-only thing and working a worker-only one', () => {
    expect(can('CLIENT', 'order.place')).toBe(true);
    expect(can('PARTNER', 'order.place')).toBe(false);
    expect(can('PARTNER', 'order.work')).toBe(true);
    expect(can('CLIENT', 'order.work')).toBe(false);
  });

  it('gives a wallet to a partner and nobody else', () => {
    expect(can('PARTNER', 'team.manage')).toBe(true);
    expect(can('SPECIALIST', 'team.manage')).toBe(false);
  });
});
