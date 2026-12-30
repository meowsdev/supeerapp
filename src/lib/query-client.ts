import { QueryClient } from '@tanstack/react-query';

/**
 * One client for the app. A phone loses its network often, so a failed query
 * retries twice and refetches when the screen comes back.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: { retry: 0 },
  },
});
