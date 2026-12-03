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

export const gazetteDaySchema = z.object({
  date: isoDate,
  /** Gazettes published that day: 0 on Sundays, more than 1 with an extraordinary issue. */
  issues: z.number().int().nonnegative(),
  /** Items in section I, "Disposiciones generales", across that day's gazettes. */
  generalProvisions: z.number().int().nonnegative(),
});

export const boeWatchSchema = z.object({
  /** Timestamp of the last successful check. */
  checkedAt: z.iso.datetime(),
  laws: z.record(z.string(), watchedLawSchema),
  gazette: z.object({
    /** Every day read since the election, oldest first and without gaps; the last one is the latest day read. */
    days: z.array(gazetteDaySchema),
    hits: z.array(gazetteHitSchema),
  }),
});

export type LawChange = z.infer<typeof lawChangeSchema>;
export type WatchedLaw = z.infer<typeof watchedLawSchema>;
export type GazetteHit = z.infer<typeof gazetteHitSchema>;
export type GazetteDay = z.infer<typeof gazetteDaySchema>;
export type BoeWatch = z.infer<typeof boeWatchSchema>;
