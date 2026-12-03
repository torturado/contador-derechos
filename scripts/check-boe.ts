// Checks the BOE open data API for changes, after the 29 November 2026 election, to the laws
// listed in src/data/rights.ts, and writes the result to src/data/boe-watch.json.
//
// Two sources, because each misses something the other catches:
// - Consolidated legislation: every later provision that modifies or repeals a tracked law, and
//   whether the law is repealed. Complete and precise, but it can lag publication by some days.
// - The daily gazette summary: new general provisions whose title cites a tracked law or one of a
//   right's keywords. Same day, and it also catches new laws, such as a ban that amends nothing.
//
// The script fails without writing anything when a request fails or a response has an unexpected
// shape, so the site never shows "no changes" built on an incomplete check.
//
// Run: pnpm check:boe

import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { z } from 'zod';
import { rights } from '../src/data/rights.ts';
import { boeWatchSchema } from '../src/lib/boe-watch.ts';
import type { BoeWatch, GazetteDay, GazetteHit, LawChange, WatchedLaw } from '../src/lib/boe-watch.ts';

const API = 'https://www.boe.es/datosabiertos/api';
const OUTPUT = new URL('../src/data/boe-watch.json', import.meta.url);

// Last provision published in the BOE before the election: the gazette of Saturday 28 November
// 2026 ends at BOE-A-2026-25081 and no gazette is published on Sundays. Section A identifiers are
// assigned in publication order, so anything above this was published after the vote. Other series
// (BOE-T for the Constitutional Court) have their own numbering and are dated one by one.
const ELECTION_CUTOFF = { series: 'A', year: 2026, number: 25_081 } as const;
const FIRST_DAY_AFTER_ELECTION = '2026-11-29';

// Sections of the daily gazette that can change a right: general provisions and the
// Constitutional Court.
const GENERAL_PROVISIONS_SECTION = '1';
const GAZETTE_SECTIONS = new Set([GENERAL_PROVISIONS_SECTION, 'T']);

// The API converts XML to JSON, so a list with a single element arrives as a plain object.
const oneOrMany = <Schema extends z.ZodType>(schema: Schema) =>
  z.union([z.array(schema), schema]).transform((value) => (Array.isArray(value) ? value : [value]));

const lawMetadataResponse = z.object({
  data: z
    .array(
      z.object({
        rango: z.object({ texto: z.string() }),
        numero_oficial: z.string(),
        titulo: z.string(),
        url_html_consolidada: z.string(),
        estatus_derogacion: z.enum(['S', 'N']),
        estatus_anulacion: z.enum(['S', 'N']),
      }),
    )
    .length(1),
});

const laterReference = z.object({
  id_norma: z.string(),
  relacion: z.object({ texto: z.string() }),
  texto: z.string().default(''),
});

const lawAnalysisResponse = z.object({
  data: z
    .array(
      z.object({
        // An empty element comes through as an empty string.
        referencias: z
          .union([
            z.object({ posteriores: oneOrMany(z.object({ posterior: oneOrMany(laterReference) })).optional() }),
            z.literal(''),
          ])
          .optional(),
      }),
    )
    .length(1),
});

const gazetteItem = z.object({ identificador: z.string(), titulo: z.string() });
const gazetteDepartment = z.object({
  item: oneOrMany(gazetteItem).optional(),
  epigrafe: oneOrMany(z.object({ item: oneOrMany(gazetteItem) })).optional(),
});
const gazetteSummaryResponse = z.object({
  data: z.object({
    sumario: z.object({
      diario: oneOrMany(
        z.object({
          seccion: oneOrMany(z.object({ codigo: z.string(), departamento: oneOrMany(gazetteDepartment).optional() })),
        }),
      ),
    }),
  }),
});

type GazetteSection = z.output<typeof gazetteSummaryResponse>['data']['sumario']['diario'][number]['seccion'][number];

/** Every item of the given gazette sections, whether listed under a department or under one of its headings. */
function gazetteItems(sections: Array<GazetteSection>): Array<z.output<typeof gazetteItem>> {
  return sections
    .flatMap((section) => section.departamento ?? [])
    .flatMap((department) => [...(department.item ?? []), ...(department.epigrafe ?? []).flatMap((heading) => heading.item)]);
}

const boeIdPattern = /^BOE-([A-Z])-(\d{4})-(\d+)$/;

async function fetchOrThrow(url: string, accept: string): Promise<Response> {
  let lastError: Error | undefined;
  for (const delayMs of [0, 1000, 4000]) {
    if (delayMs > 0) {
      await sleep(delayMs);
    }
    try {
      const response = await fetch(url, { headers: { Accept: accept } });
      if (response.ok || response.status === 404) {
        return response;
      }
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }
  throw new Error(`BOE request failed: ${url}`, { cause: lastError });
}

async function getJson<Schema extends z.ZodType>(url: string, schema: Schema): Promise<z.output<Schema>> {
  const response = await fetchOrThrow(url, 'application/json');
  if (!response.ok) {
    throw new Error(`BOE request failed: ${url}: HTTP ${response.status}`);
  }
  return schema.parse(await response.json());
}

/** The gazette summary of one day, or null when no gazette was published that day. */
async function getGazette(day: string): Promise<z.output<typeof gazetteSummaryResponse> | null> {
  const response = await fetchOrThrow(`${API}/boe/sumario/${day.replaceAll('-', '')}`, 'application/json');
  if (response.status === 404) {
    return null;
  }
  return gazetteSummaryResponse.parse(await response.json());
}

async function publicationDate(id: string): Promise<string> {
  const response = await fetchOrThrow(`https://www.boe.es/diario_boe/xml.php?id=${id}`, 'application/xml');
  const match = /<fecha_publicacion>(\d{4})(\d{2})(\d{2})<\/fecha_publicacion>/.exec(await response.text());
  if (!response.ok || !match) {
    throw new Error(`No publication date for ${id}`);
  }
  return `${match[1]}-${match[2]}-${match[3]}`;
}

/** Publication date when the provision came out after the election, otherwise null. */
async function dateIfAfterElection(id: string, knownDates: Map<string, string>): Promise<string | null> {
  const match = boeIdPattern.exec(id);
  if (!match) {
    throw new Error(`Unexpected BOE identifier: ${id}`);
  }
  const [, series, year, number] = match;
  if (Number(year) < ELECTION_CUTOFF.year) {
    return null;
  }
  if (series === ELECTION_CUTOFF.series && Number(year) === ELECTION_CUTOFF.year && Number(number) <= ELECTION_CUTOFF.number) {
    return null;
  }
  const date = knownDates.get(id) ?? (await publicationDate(id));
  knownDates.set(id, date);
  return date >= FIRST_DAY_AFTER_ELECTION ? date : null;
}

/** Chronological order: by publication date, then by identifier. */
function byPublication(a: { id: string; date: string }, b: { id: string; date: string }): number {
  return a.date.localeCompare(b.date) || a.id.localeCompare(b.id, 'en', { numeric: true });
}

function normalize(text: string): string {
  return text.normalize('NFD').replaceAll(/\p{Diacritic}/gu, '').toLowerCase().replaceAll(/\s+/g, ' ');
}

/** Matches a phrase as whole words, so "ley 4/2023" does not match "ley 14/2023" or "ley 4/20231". */
function phraseMatcher(phrase: string): RegExp {
  const escaped = normalize(phrase).replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(String.raw`(?<![\p{L}\p{N}/])${escaped}(?![\p{L}\p{N}])`, 'u');
}

function madridDay(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(date);
}

function nextDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

async function readPrevious(): Promise<BoeWatch | null> {
  let text: string;
  try {
    text = await readFile(OUTPUT, 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
  return boeWatchSchema.parse(JSON.parse(text));
}

async function checkLaw(id: string, knownDates: Map<string, string>): Promise<WatchedLaw> {
  const [metadata] = (await getJson(`${API}/legislacion-consolidada/id/${id}/metadatos`, lawMetadataResponse)).data;
  const [analysis] = (await getJson(`${API}/legislacion-consolidada/id/${id}/analisis`, lawAnalysisResponse)).data;
  if (!metadata || !analysis) {
    throw new Error(`Empty BOE response for ${id}`);
  }

  const references = analysis.referencias === '' || analysis.referencias === undefined ? [] : (analysis.referencias.posteriores ?? []);
  const changes: Array<LawChange> = [];
  for (const reference of references.flatMap((group) => group.posterior)) {
    const date = await dateIfAfterElection(reference.id_norma, knownDates);
    if (date !== null) {
      changes.push({
        id: reference.id_norma,
        date,
        relation: reference.relacion.texto.toLowerCase(),
        text: reference.texto,
        url: `https://www.boe.es/buscar/doc.php?id=${reference.id_norma}`,
      });
    }
  }

  return {
    id,
    rank: metadata.rango.texto,
    number: metadata.numero_oficial,
    title: metadata.titulo,
    url: metadata.url_html_consolidada,
    repealed: metadata.estatus_derogacion === 'S',
    annulled: metadata.estatus_anulacion === 'S',
    changes: changes.toSorted(byPublication),
  };
}

async function main() {
  const previous = await readPrevious();
  const knownDates = new Map<string, string>();
  for (const law of Object.values(previous?.laws ?? {})) {
    for (const change of law.changes) {
      knownDates.set(change.id, change.date);
    }
  }

  const laws: Record<string, WatchedLaw> = {};
  for (const id of new Set(rights.flatMap((right) => right.laws))) {
    laws[id] = await checkLaw(id, knownDates);
  }

  // Each right matches gazette titles by the citation of its laws ("Ley Orgánica 2/2010")
  // and by its own keywords.
  const matchers = rights.map((right) => ({
    rightId: right.id,
    patterns: [
      ...right.laws.flatMap((id) => {
        const law = laws[id];
        return law ? [`${law.rank} ${law.number}`] : [];
      }),
      ...right.keywords,
    ].map(phraseMatcher),
  }));

  const hits: Array<GazetteHit> = [...(previous?.gazette.hits ?? [])];
  const days: Array<GazetteDay> = [...(previous?.gazette.days ?? [])];
  const today = madridDay(new Date());
  const lastDayRead = days.at(-1)?.date;
  for (let day = lastDayRead ? nextDay(lastDayRead) : FIRST_DAY_AFTER_ELECTION; day <= today; day = nextDay(day)) {
    const gazette = await getGazette(day);
    // No gazette on Sundays. Today's may not be out yet: stop so the next run retries it.
    if (gazette === null && day === today) {
      break;
    }
    const issues = gazette?.data.sumario.diario ?? [];
    const sections = issues.flatMap((issue) => issue.seccion);
    const items = gazetteItems(sections.filter((section) => GAZETTE_SECTIONS.has(section.codigo)));
    days.push({
      date: day,
      issues: issues.length,
      generalProvisions: gazetteItems(sections.filter((section) => section.codigo === GENERAL_PROVISIONS_SECTION)).length,
    });
    for (const item of items) {
      const title = normalize(item.titulo);
      const rightIds = matchers.filter((matcher) => matcher.patterns.some((pattern) => pattern.test(title))).map((matcher) => matcher.rightId);
      if (rightIds.length > 0 && !hits.some((hit) => hit.id === item.identificador)) {
        hits.push({
          id: item.identificador,
          date: day,
          title: item.titulo,
          rightIds,
          url: `https://www.boe.es/diario_boe/txt.php?id=${item.identificador}`,
        });
      }
    }
  }

  const watch: BoeWatch = {
    checkedAt: new Date().toISOString(),
    laws,
    gazette: { days, hits: hits.toSorted(byPublication) },
  };
  await writeFile(OUTPUT, `${JSON.stringify(watch, null, 2)}\n`);

  const changeCount = Object.values(laws).reduce((sum, law) => sum + law.changes.length, 0);
  process.stdout.write(
    `BOE checked through ${days.at(-1)?.date ?? 'no day'}: ${Object.keys(laws).length} laws, ${changeCount} consolidated changes and ${hits.length} gazette matches after the election.\n`,
  );

  // One line per change not seen in the previous run. The scheduled workflow turns these lines
  // into an issue so an editor reviews them.
  const previousIds = new Set([
    ...Object.values(previous?.laws ?? {}).flatMap((law) => law.changes.map((change) => `${law.id} ${change.id}`)),
    ...(previous?.gazette.hits ?? []).map((hit) => hit.id),
  ]);
  for (const law of Object.values(laws)) {
    for (const change of law.changes.filter((item) => !previousIds.has(`${law.id} ${item.id}`))) {
      process.stdout.write(`NEW ${change.id} ${law.rank} ${law.number}: ${change.relation} ${change.text} ${change.url}\n`);
    }
  }
  for (const hit of hits.filter((item) => !previousIds.has(item.id))) {
    process.stdout.write(`NEW ${hit.id} (${hit.rightIds.join(', ')}): ${hit.title} ${hit.url}\n`);
  }
}

await main();
