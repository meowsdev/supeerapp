import { api } from '@/lib/api';
import type { PublicProfile } from './public-profile.types';

/** What one person of a chat may be shown as; the backend decides how much. */
export const publicProfileService = {
  async get(userId: string): Promise<PublicProfile> {
    const { data } = await api.get<PublicProfile>(`/public-profile/${userId}`);
    return data;
  },
};
