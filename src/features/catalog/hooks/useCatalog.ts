import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { catalogService } from '../catalog.service';
import { kindOf, type ServiceKind } from '../catalog.types';

/** The category chips, already narrowed to the kind the person is looking at. */
export function useServiceGroups(kind: ServiceKind) {
  const query = useQuery({
    queryKey: queryKeys.catalog.groups,
    queryFn: catalogService.groups,
    staleTime: 5 * 60_000,
  });

  const groups = useMemo(
    () => (query.data ?? []).filter((group) => kindOf(group) === kind),
    [query.data, kind]
  );

  return { ...query, groups };
}

/** The service rows: one kind, and one category when a chip is picked. */
export function useMainServices(kind: ServiceKind, groupId?: string) {
  const query = useQuery({
    queryKey: queryKeys.catalog.services(groupId),
    queryFn: () => catalogService.mainServices(groupId),
    staleTime: 60_000,
  });

  const services = useMemo(
    () => (query.data ?? []).filter((service) => kindOf(service) === kind),
    [query.data, kind]
  );

  return { ...query, services };
}

/** One package with its options, overview, FAQ, how to order and reviews. */
export function usePackage(id: string) {
  return useQuery({
    queryKey: queryKeys.catalog.package(id),
    queryFn: () => catalogService.subService(id),
    enabled: Boolean(id),
  });
}

/**
 * What people said about the whole service. The heading reads "Review of
 * <service>", so the reviews are the service's, not one package's — the same
 * list the web's panel shows.
 */
export function useServiceReviews(id: string) {
  return useQuery({
    queryKey: queryKeys.catalog.serviceReviews(id),
    queryFn: () => catalogService.mainServiceReviews(id, 1),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}

/** One main service with its packages and their options. */
export function useMainService(id: string) {
  return useQuery({
    queryKey: queryKeys.catalog.service(id),
    queryFn: () => catalogService.mainService(id),
    enabled: Boolean(id),
  });
}
