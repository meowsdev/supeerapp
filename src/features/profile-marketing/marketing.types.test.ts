import { shareLinkOf, SITE_URL } from './marketing.types';

describe('shareLinkOf', () => {
  it('uses the username, so renaming the account renames the link', () => {
    expect(shareLinkOf({ shareCode: 'ab23cd45', username: 'rahim' })).toBe(`${SITE_URL}/pro/rahim`);
    expect(shareLinkOf({ shareCode: 'ab23cd45', username: 'karim-ac' })).toBe(`${SITE_URL}/pro/karim-ac`);
  });

  it('falls back to the code, so a half-filled profile still has a link', () => {
    expect(shareLinkOf({ shareCode: 'ab23cd45', username: null })).toBe(`${SITE_URL}/r/ab23cd45`);
  });

  // A username saved as spaces is not a username; it would build `supeer.app/pro/` and lead nowhere.
  it('treats a blank username as none', () => {
    expect(shareLinkOf({ shareCode: 'ab23cd45', username: '   ' })).toBe(`${SITE_URL}/r/ab23cd45`);
    expect(shareLinkOf({ shareCode: 'ab23cd45', username: '' })).toBe(`${SITE_URL}/r/ab23cd45`);
  });

  it('is a short link either way: the click is counted before the page is reached', () => {
    expect(shareLinkOf({ shareCode: 'ab23cd45', username: 'rahim' })).not.toContain('/p/');
  });
});
