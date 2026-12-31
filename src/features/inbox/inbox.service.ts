import { api } from '@/lib/api';
import type { CatalogMainServiceDetail, ServiceKind } from '@/features/catalog/catalog.types';
import type { ChatSession } from '@/features/chat/chat.types';
import type { DirectoryPartner, InboxThread } from './inbox.types';

/** What the directory is narrowed to right now. Every field is optional: nothing picked means everyone. */
export type PartnerFilters = {
  kind?: ServiceKind;
  /** A main service ("Mobile Development"): the chips. */
  categoryId?: string;
  /** One of its sub-services ("Flutter"): the "All Services" list. A partner sets these as their skills. */
  serviceId?: string;
  search?: string;
};

export const inboxService = {
  /**
   * The partner directory. Open to a signed-out person, which is why the app can let a guest filter the
   * whole way down and only ask who they are at the message.
   */
  async partners(filters: PartnerFilters): Promise<DirectoryPartner[]> {
    const { data } = await api.get<DirectoryPartner[]>('/service/partners/discover', {
      params: filters,
    });
    return data;
  },

  /** The sub-services under one main service: what the "All Services" list offers. */
  async servicesOf(categoryId: string): Promise<{ id: string; name: string }[]> {
    const { data } = await api.get<CatalogMainServiceDetail>(
      `/catalog/main-services/${categoryId}`
    );
    return data.services.map((service) => ({ id: service.id, name: service.name }));
  },

  /** My own threads, newest first, one per partner. */
  async threads(): Promise<InboxThread[]> {
    const { data } = await api.get<InboxThread[]>('/chat/conversations', {
      params: { direct: 'true' },
    });
    return data;
  },

  /** The thread with this partner, started the first time a message is sent in it. */
  async open(partnerId: string, serviceId?: string): Promise<ChatSession> {
    const { data } = await api.post<ChatSession>('/chat/direct', { partnerId, serviceId });
    return data;
  },
};
