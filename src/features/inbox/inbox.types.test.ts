import { otherSide, partnerName, type InboxThread } from './inbox.types';

const thread = (clientId: string | null, partnerId: string | null, names: Partial<Record<'client' | 'partner', string | null>> = {}): InboxThread => ({
  id: 't1',
  updatedAt: '2026-12-31T00:00:00.000Z',
  unreadCount: 0,
  lastMessage: null,
  // `in`, not `??`: a test that passes `null` means null, and `??` would quietly hand back the default.
  clientUser: clientId ? { id: clientId, name: 'client' in names ? names.client! : 'Karim' } : null,
  partnerUser: partnerId ? { id: partnerId, name: 'partner' in names ? names.partner! : 'Rahim' } : null,
});

describe('partnerName', () => {
  it('prefers what a partner calls themselves', () => {
    expect(partnerName({ name: 'Rahim', companyName: 'Rahim Electric' })).toBe('Rahim Electric');
  });

  it('falls back to their own name, then to the word', () => {
    expect(partnerName({ name: 'Rahim', companyName: null })).toBe('Rahim');
    expect(partnerName({ name: null, companyName: null })).toBe('Partner');
  });

  it('treats a name of only spaces as no name', () => {
    expect(partnerName({ name: '  ', companyName: '   ' })).toBe('Partner');
  });
});

describe('otherSide', () => {
  it('shows a client the partner', () => {
    expect(otherSide(thread('me', 'them'), 'me')).toMatchObject({ id: 'them', name: 'Rahim' });
  });

  it('shows a partner the client', () => {
    expect(otherSide(thread('them', 'me'), 'me')).toMatchObject({ id: 'them', name: 'Karim' });
  });

  it("names a nameless account by what it is in THIS thread, not by one fixed word", () => {
    // A client looking at a partner with no name sees "Partner"...
    expect(otherSide(thread('me', 'them', { partner: null }), 'me').name).toBe('Partner');
    // ...and a partner looking at a nameless client sees "Client", which is the bug this guards.
    expect(otherSide(thread('them', 'me', { client: null }), 'me').name).toBe('Client');
  });

  it('does not fall over when a side is missing', () => {
    expect(otherSide(thread(null, null), 'me')).toMatchObject({ id: '', photoUrl: null });
  });
});
