// Dates of the new legislature, so the counter answers «they don't govern yet» with the number of
// rights lost at each step. Update by hand: set a date the day it is known, with its source.

import { addDays } from '../lib/days.ts';
import { LEGISLATURE_END } from '../lib/pace.ts';

export interface Milestone {
  label: string;
  /** ISO date, or null while it has no date. */
  date: string | null;
  /** Shown while the milestone has no date. */
  pendingNote?: string;
  source?: { label: string; url: string };
}

const convocation = {
  label: 'Real Decreto 806/2026, de convocatoria',
  url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742',
};

/** Day the new Government takes office, or null until it does. */
const governmentTakesOffice: string | null = null;

export const milestones: Array<Milestone> = [
  { label: 'Elecciones generales', date: '2026-11-29', source: convocation },
  { label: 'Se constituyen el Congreso y el Senado', date: '2026-12-23', source: convocation },
  {
    label: 'Investidura del presidente del Gobierno',
    date: null,
    pendingNote: 'Sin fecha. La convoca la presidencia del Congreso después del 23 de diciembre.',
  },
  { label: 'El nuevo Gobierno toma posesión', date: governmentTakesOffice, pendingNote: 'Sin fecha. Llega después de la investidura.' },
  {
    label: 'Primeros 100 días de Gobierno',
    date: governmentTakesOffice && addDays(governmentTakesOffice, 100),
    pendingNote: 'Se cuentan desde la toma de posesión.',
  },
  { label: 'Un año desde el 29-N', date: '2027-11-29' },
  { label: 'Fin de la legislatura, si no se disuelve antes', date: LEGISLATURE_END },
];
