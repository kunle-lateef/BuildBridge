import 'dotenv/config';

import { db } from '@/lib/db';
import { countUnreviewedFindings } from '@/lib/readiness';

/**
 * One-off: Ready now also needs every finding reviewed (lib/readiness.ts,
 * deriveHandoffStatus). Handoffs saved as Ready under the old rule, with
 * findings still unreviewed, move to NeedsReview here. Only Ready handoffs
 * are touched: Shared, Archived, Draft and Analyzing keep their status, and
 * the readiness score is never changed.
 *
 * Dry run by default; pass --apply to write.
 *   npx tsx scripts/recheck-ready-status.ts
 *   npx tsx scripts/recheck-ready-status.ts --apply
 */
async function main(): Promise<void> {
  const apply = process.argv.includes('--apply');
  const ready = await db.handoff.findMany({ where: { status: 'Ready' }, select: { id: true } });

  let moved = 0;
  for (const { id } of ready) {
    const unreviewed = await countUnreviewedFindings(id);
    if (unreviewed === 0) continue;
    moved += 1;
    // eslint-disable-next-line no-console -- one-off data script
    console.log(`${apply ? 'moved' : 'would move'} ${id} to NeedsReview (${unreviewed} to review)`);
    if (apply) {
      // updateMany with the status in the filter, so a handoff that changed
      // status since it was read is left alone.
      await db.handoff.updateMany({ where: { id, status: 'Ready' }, data: { status: 'NeedsReview' } });
    }
  }

  // eslint-disable-next-line no-console -- one-off data script
  console.log(`${ready.length} Ready handoffs checked, ${moved} ${apply ? 'moved' : 'to move'}.${apply ? '' : ' Pass --apply to write.'}`);
}

main()
  .catch((error: unknown) => {
    // eslint-disable-next-line no-console -- one-off data script
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => void db.$disconnect());
