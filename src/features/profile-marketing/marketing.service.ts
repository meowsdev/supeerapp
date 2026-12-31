import { api } from '@/lib/api';
import type { ProfileVisitStats, ShareLink } from './marketing.types';

/**
 * The partner's public page and what it brings in (`master-backend/src/modules/partner-marketing`).
 *
 * `stats` already carries the link, so a screen that shows both asks once.
 */
export const marketingService = {
  async link(): Promise<ShareLink> {
    const { data } = await api.get<ShareLink>('/partner-page/me/link');
    return data;
  },

  async stats(days: number): Promise<ProfileVisitStats> {
    const { data } = await api.get<ProfileVisitStats>('/partner-page/me/stats', {
      params: { days },
    });
    return data;
  },

  /** On: clients find them in the directory. Off: they do not, and the link still works for anyone holding it. */
  async setDiscoverable(isDiscoverable: boolean): Promise<{ isDiscoverable: boolean }> {
    const { data } = await api.patch<{ isDiscoverable: boolean }>('/partner-page/me/visibility', {
      isDiscoverable,
    });
    return data;
  },
};
