import { API_BASE_URL } from '@/constants/config';

/** The API's origin, without the /api/v1 path. */
const apiOrigin = API_BASE_URL.replace(/\/api\/v\d+\/?$/, '');

/**
 * An uploaded picture comes back as an absolute URL built from the host the
 * backend sees itself as — often `http://localhost:4500`, which on a phone is
 * the phone. Rewritten here to the host the app actually talks to, so one
 * tunnel or LAN address serves the API and its pictures alike.
 */
export function mediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('/')) return `${apiOrigin}${url}`;

  try {
    const parsed = new URL(url);
    return `${apiOrigin}${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

/** An icon can be an uploaded picture or a plain emoji; only one is a URL. */
export const isPictureUrl = (value: string) => /^(https?:)?\/\/|^\//.test(value);
