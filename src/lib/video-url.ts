/**
 * Reading a video link an admin typed. Ported from master-web's `lib/company-showcase.ts` word for word,
 * so the same link is understood the same way on both sides.
 */

/** The video's id when the link is a YouTube one, and null for anything else. */
export function youtubeId(url: string | null | undefined): string | null {
  const id = rawYoutubeId(url);
  return id && /^[\w-]{6,20}$/.test(id) ? id : null;
}

function rawYoutubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return parsed.pathname.slice(1).split('/')[0] || null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const fromQuery = parsed.searchParams.get('v');
      if (fromQuery) return fromQuery;
      const match = /^\/(shorts|embed|live)\/([\w-]+)/.exec(parsed.pathname);
      return match?.[2] ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

/** A video's preview picture: YouTube's own thumbnail, or null for other links. */
export const videoThumbnail = (url: string | null | undefined): string | null => {
  const id = youtubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
};

/** Where the embedded player is told it is playing. YouTube refuses a player with no home (error 153). */
const ORIGIN = 'https://supeer.app';

/** What a `<WebView>` is handed to play one link: a page, and the address that page is served from. */
export type VideoPage = { html: string; baseUrl: string };

/**
 * The page a `<WebView>` is given to play this link **inside the app**.
 *
 * A YouTube link cannot be handed to a video player: the address is a page, not a film. It is played by
 * its own embed, the privacy one the web uses, with `playsinline` so a phone does not hand it to the
 * system player and leave the app. Anything else is a file, and an HTML5 `<video>` plays it with the
 * platform's own controls.
 *
 * **The embed is always written into a page of ours with a `baseUrl`**, never loaded as an address of its
 * own. A WebView given the embed directly has no origin to send, and YouTube answers that with
 * *"Video player configuration error, Error 153"* instead of the film (seen on the emulator, 2026-12-31).
 */
export function videoPage(url: string): VideoPage {
  const id = youtubeId(url);
  const body = id
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1&origin=${encodeURIComponent(ORIGIN)}" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
    : `<video src="${escapeAttribute(url)}" controls autoplay playsinline></video>`;
  return {
    baseUrl: ORIGIN,
    html: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#000;height:100%;overflow:hidden}iframe,video{display:block;border:0;width:100%;height:100%}video{object-fit:contain}</style>
</head><body>${body}</body></html>`,
  };
}

/** The link goes into an HTML attribute, so the characters that could close it are escaped. */
const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
