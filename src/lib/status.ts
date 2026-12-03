import watchJson from '../data/boe-watch.json';
import { rights } from '../data/rights.ts';
import type { Review, Right, Stage } from '../data/rights.ts';
import { boeWatchSchema } from './boe-watch.ts';
import { ELECTION_DATE, daysBetween } from './days.ts';
import type { WatchedLaw } from './boe-watch.ts';

export const watch = boeWatchSchema.parse(watchJson);


/** Where a right stands. `pendiente` means the BOE changed one of its laws and nobody has judged it yet. */
export type Status = Stage | 'pendiente' | 'perdido';

export interface Finding {
  id: string;
  date: string;
  /** What the BOE says changed, or the title of the new provision. */
  text: string;
  /** BOE relation ("se modifica", "se deroga"), absent for gazette title matches. */
  relation?: string;
  url: string;
  review?: Review;
}

export interface TrackedRight extends Right {
  status: Status;
  lawsWatched: Array<WatchedLaw>;
  findings: Array<Finding>;
}

/** Verdicts that count a right as lost. */
export const LOSS_VERDICTS: ReadonlySet<string> = new Set(['suprime', 'recorta']);

function findingsFor(right: Right, laws: Array<WatchedLaw>): Array<Finding> {
  const byId = new Map<string, Finding>();
  for (const law of laws) {
    for (const change of law.changes) {
      byId.set(change.id, {
        id: change.id,
        date: change.date,
        text: `${change.relation} ${change.text}`.trim(),
        relation: change.relation,
        url: change.url,
      });
    }
  }
  // A gazette match usually turns up again once the BOE consolidates it; keep the consolidated
  // entry, which says what exactly changed.
  for (const hit of watch.gazette.hits) {
    if (hit.rightIds.includes(right.id) && !byId.has(hit.id)) {
      byId.set(hit.id, { id: hit.id, date: hit.date, text: hit.title, url: hit.url });
    }
  }

  for (const reviewedId of Object.keys(right.reviews)) {
    if (!byId.has(reviewedId)) {
      throw new Error(`Review ${reviewedId} on "${right.id}" does not match any BOE change found for that right.`);
    }
  }

  return [...byId.values()]
    .map((finding) => ({ ...finding, review: right.reviews[finding.id] }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id, 'en', { numeric: true }));
}

function statusOf(right: Right, laws: Array<WatchedLaw>, findings: Array<Finding>): Status {
  if (findings.some((finding) => finding.review && LOSS_VERDICTS.has(finding.review.verdict))) {return 'perdido';}
  if (findings.some((finding) => !finding.review)) {return 'pendiente';}
  // A repeal the BOE records without a reviewed change behind it still needs a verdict.
  if (laws.some((law) => law.repealed || law.annulled)) {return 'pendiente';}
  return right.stage;
}

export const trackedRights: Array<TrackedRight> = rights.map((right) => {
  const lawsWatched = right.laws.map((id) => {
    const law = watch.laws[id];
    if (!law) {throw new Error(`Law ${id} for "${right.id}" is missing from boe-watch.json. Run pnpm check:boe.`);}
    return law;
  });
  const findings = findingsFor(right, lawsWatched);
  return { ...right, lawsWatched, findings, status: statusOf(right, lawsWatched, findings) };
});

/** Order of the ladder, from a warning to a lost right. */
export const STATUS_ORDER: Array<Status> = ['advertido', 'prometido', 'en_tramite', 'pendiente', 'perdido'];

export const STATUS_LABEL: Record<Status, string> = {
  advertido: 'Solo advertido',
  prometido: 'En su programa',
  en_tramite: 'En trámite',
  pendiente: 'Cambio por revisar',
  perdido: 'Perdido',
};

/** Tailwind background class per status, spelled out so Tailwind finds every class. */
export const STATUS_BACKGROUND: Record<Status, string> = {
  advertido: 'bg-advertido',
  prometido: 'bg-prometido',
  en_tramite: 'bg-en-tramite',
  pendiente: 'bg-pendiente',
  perdido: 'bg-perdido',
};

export const VERDICT_LABEL: Record<Review['verdict'], string> = {
  suprime: 'Lo suprime',
  recorta: 'Lo recorta',
  no_afecta: 'No lo toca',
  amplia: 'Lo amplía',
};

export function countByStatus(list: Array<TrackedRight>): Record<Status, number> {
  const counts: Record<Status, number> = { advertido: 0, prometido: 0, en_tramite: 0, pendiente: 0, perdido: 0 };
  for (const right of list) {
    counts[right.status] += 1;
  }
  return counts;
}

export interface TimelineEntry extends Omit<Finding, 'review'> {
  /** The rights this change touches, each with its own verdict: one change can cut one right and not another. */
  affects: Array<{ right: TrackedRight; review?: Review }>;
}

/** Every BOE finding across rights, newest first. */
export function timeline(list: Array<TrackedRight>): Array<TimelineEntry> {
  const entries = new Map<string, TimelineEntry>();
  for (const right of list) {
    for (const { review, ...finding } of right.findings) {
      const entry = entries.get(finding.id) ?? { ...finding, affects: [] };
      entry.affects.push({ right, review });
      entries.set(finding.id, entry);
    }
  }
  return [...entries.values()].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id, 'en', { numeric: true }));
}

function cutsARight(entry: TimelineEntry): boolean {
  return entry.affects.some(({ review }) => review && LOSS_VERDICTS.has(review.verdict));
}

/** The newest BOE change with a verdict that cuts a right, from a newest-first timeline. */
export function latestLoss(entries: Array<TimelineEntry>): TimelineEntry | undefined {
  return entries.find(cutsARight);
}

/**
 * Lengths in days of the streaks that a lost right has already ended: from the election to the first
 * loss, then from each loss to the next. The streak still running is not included.
 */
export function finishedStreaks(entries: Array<TimelineEntry>): Array<number> {
  const lossDates = [...new Set(entries.flatMap((entry) => (cutsARight(entry) ? [entry.date] : [])))].sort();
  return lossDates.map((date, index) => daysBetween(lossDates[index - 1] ?? ELECTION_DATE, date));
}
