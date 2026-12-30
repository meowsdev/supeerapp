import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useLanguageStore } from '@/store/useLanguageStore';
import { supportService } from '../support.service';
import type { SupportIdentity } from '../support.types';

/**
 * What the Support chat calls itself to a Client, Partner or Specialist: only
 * the picture, head and sub-head an admin writes in Settings > Support (owner,
 * 2026-12-18). Support and the company profile are two separate identities,
 * and a field left empty shows as a skeleton — never the company's logo, name
 * or tagline.
 *
 * The head and the sub-head are written twice, English and Bangla (owner,
 * 2026-12-29): switching the language switches what Support calls itself, and
 * a missing Bangla line falls back to the English one.
 */
export function useSupportIdentity(): { identity: SupportIdentity; isLoading: boolean } {
  const language = useLanguageStore((state) => state.language);
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.support.identity,
    queryFn: supportService.identity,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const bangla = language === 'bn';
  return {
    identity: {
      name: (bangla ? data?.nameBn : data?.name) || data?.name || '',
      tagline: (bangla ? data?.taglineBn : data?.tagline) || data?.tagline || '',
      logoUrl: data?.logoUrl ?? null,
    },
    isLoading,
  };
}
