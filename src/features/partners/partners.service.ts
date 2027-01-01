import { api } from '@/lib/api';
import type { CatalogMainServiceDetail, ServiceKind } from '@/features/catalog/catalog.types';
import type { DirectoryPartner } from './partners.types';
import type { PartnerPage } from './partner-page.types';

/** What the directory is narrowed to right now. Every field is optional: nothing picked means everyone. */
export type PartnerFilters = {
  kind?: ServiceKind;
  /** A main service ("Mobile Development"): the chips. */
  categoryId?: string;
  /** One of its sub-services ("Flutter"): the "All Services" list. A partner sets these as their skills. */
  serviceId?: string;
  search?: string;
};

export const partnersService = {
  /**
   * The partner directory. Open to a signed-out person, which is why the app can let a guest filter the
   * whole way down and only ask who they are at the message.
   */
  async discover(filters: PartnerFilters): Promise<DirectoryPartner[]> {
    const { data } = await api.get<DirectoryPartner[]>('/service/partners/discover', {
      params: filters,
    });
    return data;
  },

  /**
   * One partner's public page, by their account id. Open to a signed-out person, like the website's own
   * `/pro/<name>`; the app holds ids rather than names, which is why it asks through this door.
   */
  async page(userId: string): Promise<PartnerPage> {
    const { data } = await api.get<PartnerPage>(`/partner-page/user/${userId}`);
    return data;
  },

  /** The sub-services under one main service: what the "All Services" list offers. */
  async servicesOf(categoryId: string): Promise<{ id: string; name: string }[]> {
    const { data } = await api.get<CatalogMainServiceDetail>(
      `/catalog/main-services/${categoryId}`
    );
    return data.services.map((service) => ({ id: service.id, name: service.name }));
  },
};
