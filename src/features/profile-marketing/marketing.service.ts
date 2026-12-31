import { api } from '@/lib/api';
import type { PartnerShowcase, ProfileVisitStats, ShareLink } from './marketing.types';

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

  /** What the partner has written on their own page, for the editor to open. */
  async showcase(): Promise<PartnerShowcase> {
    const { data } = await api.get<PartnerShowcase>('/partner-page/me/showcase');
    return data;
  },

  /**
   * Save it, whole: anything left out is cleared. The answer is the **cleaned** page, so the editor is put
   * back to exactly what visitors will see -- a link the server refused disappears in front of the partner
   * instead of looking saved.
   */
  async saveShowcase(showcase: PartnerShowcase): Promise<PartnerShowcase> {
    const { data } = await api.patch<PartnerShowcase>('/partner-page/me/showcase', { showcase });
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
