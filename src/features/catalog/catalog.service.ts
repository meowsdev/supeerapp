import { api } from '@/lib/api';
import type {
  CatalogGroup,
  CatalogMainService,
  CatalogMainServiceDetail,
  CatalogReviewPage,
  CatalogSubServiceDetail,
} from './catalog.types';

/**
 * Public reads: no account needed, which is what lets the app open straight
 * on the services list. The backend answers these without a token.
 */
export const catalogService = {
  async groups(): Promise<CatalogGroup[]> {
    const { data } = await api.get<CatalogGroup[]>('/catalog/groups');
    return data;
  },

  async mainServices(groupId?: string): Promise<CatalogMainService[]> {
    const { data } = await api.get<CatalogMainService[]>('/catalog/main-services', {
      params: groupId ? { groupId } : undefined,
    });
    return data;
  },

  async mainService(id: string): Promise<CatalogMainServiceDetail> {
    const { data } = await api.get<CatalogMainServiceDetail>(`/catalog/main-services/${id}`);
    return data;
  },

  async subService(id: string): Promise<CatalogSubServiceDetail> {
    const { data } = await api.get<CatalogSubServiceDetail>(`/catalog/sub-services/${id}`);
    return data;
  },

  /** The whole service's reviews — what the "Review of <service>" section shows, as on the web. */
  async mainServiceReviews(id: string, page: number): Promise<CatalogReviewPage> {
    const { data } = await api.get<CatalogReviewPage>(`/catalog/main-services/${id}/reviews`, {
      params: { page },
    });
    return data;
  },

  async subServiceReviews(id: string, page: number): Promise<CatalogReviewPage> {
    const { data } = await api.get<CatalogReviewPage>(`/catalog/sub-services/${id}/reviews`, {
      params: { page },
    });
    return data;
  },
};
