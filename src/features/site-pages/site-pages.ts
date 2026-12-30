import { api } from '@/lib/api';

/** The site's own information pages, in the order Settings lists them. */
export const SITE_PAGE_KEYS = [
  'ABOUT',
  'CONTACT',
  'TERMS',
  'PRIVACY',
  'REFUND',
  'DELIVERY',
  'DELETE_ACCOUNT',
] as const;

export type SitePageKey = (typeof SITE_PAGE_KEYS)[number];

/** What each page is called before it has been written. */
export const SITE_PAGE_LABEL: Record<SitePageKey, string> = {
  ABOUT: 'About us',
  CONTACT: 'Contact us',
  TERMS: 'Terms and conditions',
  PRIVACY: 'Privacy policy',
  REFUND: 'Refund policy',
  DELIVERY: 'Delivery policy',
  DELETE_ACCOUNT: 'Delete my account',
};

export type SitePageSection = { heading: string; body: string };

export type SitePageContact = { address: string; phone: string; email: string; hours: string };

export type SitePage = {
  key: SitePageKey;
  title: string;
  intro: string;
  sections: SitePageSection[];
  contact: SitePageContact | null;
  updatedAt: string | null;
};

const text = (value: unknown) => (typeof value === 'string' ? value : '');

/**
 * A page as every screen expects it, whatever the database holds: a missing
 * or non-text field becomes '' — master-web's own `normalizeSitePage`, for
 * the very reason it was written there (a page saved without its email once
 * took the whole site down on `.trim()`).
 */
export function normalizeSitePage(raw: unknown): SitePage | null {
  if (!raw || typeof raw !== 'object') return null;
  const page = raw as Partial<Record<keyof SitePage, unknown>>;
  const contact =
    page.contact && typeof page.contact === 'object'
      ? (page.contact as Partial<Record<keyof SitePageContact, unknown>>)
      : null;

  return {
    key: page.key as SitePageKey,
    title: text(page.title),
    intro: text(page.intro),
    sections: Array.isArray(page.sections)
      ? page.sections
          .filter((section): section is Record<string, unknown> => Boolean(section) && typeof section === 'object')
          .map((section) => ({ heading: text(section.heading), body: text(section.body) }))
      : [],
    contact: contact
      ? {
          address: text(contact.address),
          phone: text(contact.phone),
          email: text(contact.email),
          hours: text(contact.hours),
        }
      : null,
    updatedAt: typeof page.updatedAt === 'string' ? page.updatedAt : null,
  };
}

/** Anyone, signed in or not: the page as the office wrote it, or null. */
export const sitePagesService = {
  async get(key: SitePageKey): Promise<SitePage | null> {
    const { data } = await api.get<SitePage | ''>(`/site-pages/${key}`);
    return normalizeSitePage(data);
  },
};
