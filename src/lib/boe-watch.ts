// Shape of src/data/boe-watch.json, written by scripts/check-boe.ts and read by the site.

import { z } from 'zod';

const isoDate = z.iso.date();

export const lawChangeSchema = z.object({
  /** BOE identifier of the provision that changes the law. */
  id: z.string(),
  /** Publication date of that provision. */
  date: isoDate,
  /** BOE relation in lower case, such as "se modifica" or "se deroga". */
  relation: z.string(),
  /** BOE description of what changes. */
  text: z.string(),
  url: z.url(),
});

export const watchedLawSchema = z.object({
  id: z.string(),
  /** "Ley", "Ley Orgánica", "Real Decreto Legislativo". */
  rank: z.string(),
  /** Official number, such as "12/2023". */
  number: z.string(),
  title: z.string(),
  url: z.url(),
  repealed: z.boolean(),
  annulled: z.boolean(),
  /** Changes published after the election, oldest first. */
  changes: z.array(lawChangeSchema),
});

export const gazetteHitSchema = z.object({
  id: z.string(),
  date: isoDate,
  title: z.string(),
  /** Rights whose laws or keywords the title matches. */
  rightIds: z.array(z.string()),
  url: z.url(),
});

export const boeWatchSchema = z.object({
  /** Timestamp of the last successful check. */
  checkedAt: z.iso.datetime(),
  laws: z.record(z.string(), watchedLawSchema),
  gazette: z.object({
    /** Last gazette day read. */
    scannedThrough: isoDate.nullable(),
    hits: z.array(gazetteHitSchema),
  }),
});

export type LawChange = z.infer<typeof lawChangeSchema>;
export type WatchedLaw = z.infer<typeof watchedLawSchema>;
export type GazetteHit = z.infer<typeof gazetteHitSchema>;
export type BoeWatch = z.infer<typeof boeWatchSchema>;
