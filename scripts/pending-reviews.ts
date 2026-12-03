// Lists every BOE change that still needs an editor's verdict, grouped by right, so a review can
// start from the full queue rather than from the daily issue alone. Exits with status 1 when
// something is pending, so a scheduled job can tell the two cases apart.
//
// Run: pnpm pending:reviews

import { trackedRights } from '../src/lib/status.ts';

let pending = 0;
for (const right of trackedRights) {
  const unreviewed = right.findings.filter((finding) => !finding.review);
  const repealedLaws = right.lawsWatched.filter((law) => law.repealed || law.annulled);
  if (unreviewed.length === 0 && repealedLaws.length === 0) {
    continue;
  }
  process.stdout.write(`\n${right.id} — ${right.title}\n`);
  for (const finding of unreviewed) {
    pending += 1;
    process.stdout.write(`  ${finding.id} ${finding.date} ${finding.relation ? 'consolidada' : 'sumario'}: ${finding.text}\n    ${finding.url}\n`);
  }
  for (const law of repealedLaws) {
    pending += 1;
    process.stdout.write(`  ${law.id} figura como ${law.repealed ? 'derogada' : 'anulada'} en el BOE.\n`);
  }
}

process.stdout.write(pending === 0 ? 'Nada pendiente de revisar.\n' : `\n${pending} pendientes.\n`);
process.exitCode = pending === 0 ? 0 : 1;
