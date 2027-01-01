import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { partnersService, type PartnerFilters } from '../partners.service';

/** The partner directory, narrowed by whatever is picked. A signed-out person reads it too. */
export function usePartnerDirectory(filters: PartnerFilters) {
  return useQuery({
    queryKey: queryKeys.partners.directory(filters),
    queryFn: () => partnersService.discover(filters),
    staleTime: 60_000,
  });
}

/** One partner's public page, read when their card is opened. A guest reads it too. */
export function usePartnerPage(userId: string) {
  return useQuery({
    queryKey: queryKeys.partners.page(userId),
    queryFn: () => partnersService.page(userId),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}

/** The sub-services of the picked category: the "All Services" list. */
export function useCategoryServices(categoryId?: string) {
  return useQuery({
    queryKey: queryKeys.partners.services(categoryId ?? ''),
    queryFn: () => partnersService.servicesOf(categoryId!),
    enabled: Boolean(categoryId),
    staleTime: 5 * 60_000,
  });
}
