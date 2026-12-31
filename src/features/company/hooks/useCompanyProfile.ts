import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { companyService } from '../company.service';

/** Who the company is, for the Company info screen. */
export function useCompanyProfile() {
  return useQuery({
    queryKey: queryKeys.company.profile,
    queryFn: companyService.profile,
    staleTime: 10 * 60_000,
  });
}

/** The store reviews an admin copied in, under the showcase sections. */
export function useCompanyReviews() {
  return useQuery({
    queryKey: queryKeys.company.reviews,
    queryFn: companyService.reviews,
    staleTime: 10 * 60_000,
    retry: 1,
  });
}
