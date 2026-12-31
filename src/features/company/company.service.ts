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

/** One client's words, with their video when they gave one. */
export type ShowcaseStory = {
  quote: string;
  name: string;
  role: string;
  photoUrl: string | null;
  videoUrl: string | null;
};

/**
 * The sections an admin writes in Settings, the same shape master-web reads
 * (`lib/company-showcase.ts`). A section nobody filled in is simply empty,
 * and the screen leaves it out — never a stand-in picture or wording.
 */
export type CompanyShowcase = {
  stats: { value: string; label: string }[];
  whyUs: { title: string; items: { icon: string; label: string }[]; imageUrl: string | null };
  howItWorks: { title: string; steps: { title: string; text: string }[]; videoUrl: string | null };
  stories: { title: string; items: ShowcaseStory[] };
  app: { title: string; text: string; playStoreUrl: string | null; appStoreUrl: string | null };
  hotline: { text: string; phone: string | null };
  social: Partial<Record<SocialNetwork, string | null>>;
};

/** The company as every member sees it. A field nobody wrote is empty. */
export type CompanyProfile = {
  name: string | null;
  tagline: string | null;
  bio: string | null;
  logoUrl: string | null;
  showcase?: Partial<CompanyShowcase> | null;
  updatedAt: string | null;
};

/** A store review an admin copied onto the company profile. */
export type CompanyReview = {
  id: string;
  reviewerName: string;
  reviewerPhotoUrl: string | null;
  /** 1 to 5. */
  rating: number;
  text: string;
  source: 'PLAY_STORE' | 'APP_STORE';
  /** When it was posted on the store (ISO date). */
  reviewedAt: string;
};

/** Every section present, whatever the backend sent: the screens read it blind. */
export const showcaseOf = (value: Partial<CompanyShowcase> | null | undefined): CompanyShowcase => ({
  stats: value?.stats ?? [],
  whyUs: value?.whyUs ?? { title: '', items: [], imageUrl: null },
  howItWorks: value?.howItWorks ?? { title: '', steps: [], videoUrl: null },
  stories: value?.stories ?? { title: '', items: [] },
  app: value?.app ?? { title: '', text: '', playStoreUrl: null, appStoreUrl: null },
  hotline: value?.hotline ?? { text: '', phone: null },
  social: value?.social ?? {},
});

/** The company's own public profile; the same calls the web's drawer reads. */
export const companyService = {
  async profile(): Promise<CompanyProfile> {
    const { data } = await api.get<CompanyProfile>('/company-profile');
    return data;
  },

  async reviews(): Promise<CompanyReview[]> {
    const { data } = await api.get<CompanyReview[]>('/company-profile/reviews');
    return data;
  },
};
