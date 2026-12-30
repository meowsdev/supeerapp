import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { sitePagesService, type SitePageKey } from '../site-pages';

/** One written page of the site. Null means the office never wrote it. */
export function useSitePage(key: SitePageKey) {
  return useQuery({
    queryKey: queryKeys.sitePages.one(key),
    queryFn: () => sitePagesService.get(key),
    staleTime: 10 * 60_000,
  });
}
