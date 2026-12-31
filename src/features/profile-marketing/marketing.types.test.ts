import { shareLinkOf, SITE_URL } from './marketing.types';

describe('shareLinkOf', () => {
  it('is the short link, not the profile address: a click is counted before the page is reached', () => {
    expect(shareLinkOf('ab23cd45')).toBe(`${SITE_URL}/r/ab23cd45`);
  });
});
