// Structured data (schema.org JSON-LD) that tells search engines what each page is. Every value
// repeats something the page already shows; nothing here is written only for a crawler.

import type { Article, BreadcrumbList, Graph, Organization, Thing, WebPage, WebSite } from 'schema-dts';

import { watch } from './status.ts';
import type { TrackedRight } from './status.ts';

export const SITE_NAME = 'Contador de derechos perdidos';

const LANGUAGE = 'es';

function absolute(path: string, site: URL): string {
  return new URL(path, site).href;
}

function organizationId(site: URL): string {
  return absolute('/#organization', site);
}

function websiteId(site: URL): string {
  return absolute('/#website', site);
}

/** The site and its publisher. Google reads the site name it shows in results from the WebSite node. */
function siteNodes(site: URL): [WebSite, Organization] {
  return [
    {
      '@type': 'WebSite',
      '@id': websiteId(site),
      url: site.href,
      name: SITE_NAME,
      inLanguage: LANGUAGE,
      publisher: { '@id': organizationId(site) },
    },
    {
      '@type': 'Organization',
      '@id': organizationId(site),
      name: SITE_NAME,
      url: site.href,
      logo: absolute('/favicon.svg', site),
    },
  ];
}

const madridOffset = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', timeZoneName: 'longOffset' });

/**
 * Midnight in Madrid on an ISO date, with its UTC offset: «2026-12-02T00:00:00+01:00». Google asks for
 * dates with a time and a time zone, and reads a bare date in its crawler's zone.
 */
function madridMidnight(isoDate: string): string {
  // Midnight UTC is 01:00 or 02:00 in Madrid, before either daylight-saving change of the day, so it
  // has the same offset as midnight in Madrid.
  const zone = madridOffset.formatToParts(new Date(`${isoDate}T00:00:00Z`)).find((part) => part.type === 'timeZoneName')?.value;
  const offset = zone?.match(/^GMT([+-]\d{2}:\d{2})$/)?.[1];
  if (!offset) {
    throw new Error(`No UTC offset for ${isoDate} in Madrid.`);
  }
  return `${isoDate}T00:00:00${offset}`;
}

export interface PageMeta {
  /** Path of the page, with its trailing slash. */
  path: string;
  title: string;
  description: string;
  /** Absolute address of the share card. */
  image: string;
  /** Name of the page in the trail from the home page. The home page has none. */
  breadcrumb?: string;
}

function breadcrumbId(page: PageMeta, site: URL): string {
  return `${absolute(page.path, site)}#breadcrumb`;
}

function pageNodes(page: PageMeta, site: URL): Array<WebPage | BreadcrumbList> {
  const url = absolute(page.path, site);
  const webPage: WebPage = {
    '@type': 'WebPage',
    '@id': url,
    url,
    name: page.title,
    description: page.description,
    inLanguage: LANGUAGE,
    isPartOf: { '@id': websiteId(site) },
    primaryImageOfPage: { '@type': 'ImageObject', url: page.image },
    // Every page is rebuilt from the BOE check, and says so in its masthead or its stamp.
    dateModified: watch.checkedAt,
  };
  if (page.breadcrumb === undefined) {
    return [webPage];
  }
  return [
    { ...webPage, breadcrumb: { '@id': breadcrumbId(page, site) } },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId(page, site),
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: site.href },
        { '@type': 'ListItem', position: 2, name: page.breadcrumb, item: url },
      ],
    },
  ];
}

/**
 * The page of one right as an article: the question it answers, when the right joined the list and
 * when the BOE was last checked, which is the date the answer on the page carries.
 */
export function rightArticle(right: TrackedRight, page: PageMeta & { headline: string }, site: URL): Article {
  const url = absolute(page.path, site);
  const published = madridMidnight(right.listedOn);
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@id': url },
    isPartOf: { '@id': url },
    headline: page.headline,
    description: page.description,
    image: page.image,
    inLanguage: LANGUAGE,
    datePublished: published,
    // A right listed after the last check has not been checked since, so its page is as old as its listing.
    dateModified: Date.parse(published) > Date.parse(watch.checkedAt) ? published : watch.checkedAt,
    author: { '@id': organizationId(site) },
    publisher: { '@id': organizationId(site) },
    about: right.lawsWatched.map((law) => ({
      '@type': 'Legislation',
      name: law.title,
      legislationIdentifier: law.id,
      url: law.url,
    })),
  };
}

/** The JSON-LD of a page: the site, the page, its trail and whatever else the page describes. */
export function structuredData(page: PageMeta, site: URL, extra: Array<Thing> = []): Graph {
  return { '@context': 'https://schema.org', '@graph': [...siteNodes(site), ...pageNodes(page, site), ...extra] };
}

/** Serialised for a `<script type="application/ld+json">`: «<» is escaped so no value can close the tag. */
export function serializeStructuredData(graph: Graph): string {
  return JSON.stringify(graph).replaceAll('<', String.raw`\u003c`);
}
