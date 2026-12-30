import { api } from '@/lib/api';

/** The ways the office can be reached, as an admin saved them in Settings. */
export const SOCIAL_NETWORKS = [
  'facebook',
  'youtube',
  'instagram',
  'tiktok',
  'linkedin',
  'x',
  'whatsapp',
  'telegram',
  'website',
] as const;

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

/** The company as every member sees it. A field nobody wrote is empty. */
export type CompanyProfile = {
  name: string | null;
  tagline: string | null;
  bio: string | null;
  logoUrl: string | null;
  showcase?: {
    hotline?: { text: string; phone: string | null };
    social?: Partial<Record<SocialNetwork, string | null>>;
  } | null;
  updatedAt: string | null;
};

/** The company's own public profile; the same call the Support head reads. */
export const companyService = {
  async profile(): Promise<CompanyProfile> {
    const { data } = await api.get<CompanyProfile>('/company-profile');
    return data;
  },
};
