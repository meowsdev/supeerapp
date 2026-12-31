import { retryUnlessTheServerAnswered } from './query-client';

/*
 * The owner's log, 2026-12-31: one order he was no longer on produced three
 * identical 403s per query, every 20 and 30 seconds, for as long as the screen
 * was open. The retry was the multiplier. These tests are what stop it coming
 * back.
 */
const refused = (status: number) => ({ response: { status } });

describe('retryUnlessTheServerAnswered', () => {
  it('never asks again when the server itself refused', () => {
    for (const status of [400, 401, 403, 404, 409, 422, 429]) {
      expect(retryUnlessTheServerAnswered(0, refused(status))).toBe(false);
    }
  });

  it('asks again when the server broke, because that can pass', () => {
    expect(retryUnlessTheServerAnswered(0, refused(500))).toBe(true);
    expect(retryUnlessTheServerAnswered(1, refused(503))).toBe(true);
  });

  it('asks again when the request never arrived at all', () => {
    // A phone off the network: axios gives an error with no response on it.
    expect(retryUnlessTheServerAnswered(0, new Error('Network Error'))).toBe(true);
    expect(retryUnlessTheServerAnswered(0, null)).toBe(true);
    expect(retryUnlessTheServerAnswered(0, undefined)).toBe(true);
  });

  it('gives up after two tries, so a dead network does not loop', () => {
    expect(retryUnlessTheServerAnswered(1, new Error('Network Error'))).toBe(true);
    expect(retryUnlessTheServerAnswered(2, new Error('Network Error'))).toBe(false);
    expect(retryUnlessTheServerAnswered(9, new Error('Network Error'))).toBe(false);
  });

  it('is not fooled by something that only looks like a response', () => {
    expect(retryUnlessTheServerAnswered(0, { response: {} })).toBe(true);
    expect(retryUnlessTheServerAnswered(0, { response: { status: '403' } })).toBe(true);
  });
});
