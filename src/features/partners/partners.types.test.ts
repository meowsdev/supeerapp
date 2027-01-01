import { partnerName } from './partners.types';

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
