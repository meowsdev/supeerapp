import { QueryClient } from '@tanstack/react-query';

/**
 * Was this worth asking again?
 *
 * A phone loses its network often, so a query that failed on the way out is
 * worth a second and a third try. An answer the server actually gave —
 * "you may not read this order" (403), "there is no such thing" (404), "your
 * session ran out" (401) — will say the same thing however many times it is
 * asked, so asking again is only noise in the log and work for the server.
 *
 * This was costing real requests: an order someone no longer has access to
 * made three calls per screen per poll instead of one (owner's log,
 * 2026-12-31). A 401 is left to `lib/api.ts`, which refreshes the session
 * once and replays the call itself.
 */
const RETRIES = 2;

export function retryUnlessTheServerAnswered(failureCount: number, error: unknown): boolean {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) return false;
  return failureCount < RETRIES;
}

/**
 * One client for the app. A failed query retries twice and refetches when the
 * screen comes back.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: retryUnlessTheServerAnswered,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: { retry: 0 },
  },
});
