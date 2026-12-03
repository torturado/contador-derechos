// Visit counts with Umami: self-hosted, without cookies. Layout.astro loads its script and reports
// the events below. Keep this module free of data imports so the browser bundle stays small.

export const umami = {
  scriptUrl: 'https://umamita.derrumbar.top/script.js',
  websiteId: '7e7cf3ff-22ae-429c-b7d8-ced6dfd0b49d',
} as const;

/**
 * Events and the data each one carries. Every value is public: a BOE identifier, the id of a right or
 * the kind of share. What a reader ticks in «lista negra» or bets in the quiniela never leaves the page.
 */
export interface AnalyticsEvents {
  /** A reader opens a source on boe.es. */
  fuente_boe: { documento: string };
  /** A reader opens the post composer on X or copies a link to share. */
  compartir: { medio: 'x' | 'enlace' };
  /** A reader downloads the certificate of a right. */
  certificado: { derecho: string };
}

/** One event with its data. */
export type AnalyticsEvent = { [Name in keyof AnalyticsEvents]: { name: Name; data: AnalyticsEvents[Name] } }[keyof AnalyticsEvents];

declare global {
  interface Window {
    umami?: { track: (name: string, data: Record<string, string>) => void };
  }
}

/** Reports an event. Does nothing when a blocker has stopped Umami's script. */
export function track(event: AnalyticsEvent): void {
  // Umami sends with `keepalive` and swallows its own network errors, so a click never waits for it.
  window.umami?.track(event.name, event.data);
}

/** The event a click on a link stands for, if any. */
export function linkEvent(link: HTMLAnchorElement): AnalyticsEvent | undefined {
  let url: URL;
  try {
    url = new URL(link.href);
  } catch {
    return undefined;
  }
  if (link.hasAttribute('download')) {
    // Certificates live at /derechos/<id>/certificado.png.
    return { name: 'certificado', data: { derecho: url.pathname.split('/')[2] ?? '' } };
  }
  if (url.hostname === 'x.com' && url.pathname.startsWith('/intent/')) {
    return { name: 'compartir', data: { medio: 'x' } };
  }
  if (url.hostname === 'boe.es' || url.hostname.endsWith('.boe.es')) {
    return { name: 'fuente_boe', data: { documento: url.searchParams.get('id') ?? url.pathname } };
  }
  return undefined;
}
