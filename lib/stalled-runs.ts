import type { AnalysisRunStatus } from '@prisma/client';

import { db } from '@/lib/db';
import { logger } from '@/lib/logger';
import { enqueueNotification } from '@/lib/notification-queue';
import { recomputeHandoffReadiness } from '@/lib/readiness';

/**
 * A run whose job was lost never reaches the pipeline's own failure path:
 * the queue drain (.github/workflows/process-queues.yml) runs every 5
 * minutes and is killed after 10, and a job Redis drops is simply gone. The
 * run then stays Queued/Processing forever, the page polls forever, and
 * "Try again" reattaches to it (lib/analysis.ts findInFlightRun).
 *
 * Agreed with the developer on Dec 18 (Figma `04 — Handoff`, "Analysis
 * stopped"): a run still Queued 30 minutes after it was created, or still
 * Processing 20 minutes after it started, has stopped. Both limits leave
 * room for a slow but live run: the drain can be delayed by GitHub, and 20
 * is double the drain's 10-minute kill.
 */
export const QUEUED_STALL_MS = 30 * 60 * 1000;
export const PROCESSING_STALL_MS = 20 * 60 * 1000;

/** errorCode on a run this sweep stopped. The UI keys its "Analysis stopped" copy off it. */
export const STALLED_ERROR_CODE = 'stalled';

type RunTiming = { status: AnalysisRunStatus; createdAt: Date; startedAt: Date | null };

export function isStalled(run: RunTiming, now: Date = new Date()): boolean {
  if (run.status === 'Queued') {
    return now.getTime() - run.createdAt.getTime() >= QUEUED_STALL_MS;
  }
  if (run.status === 'Processing') {
    const started = run.startedAt ?? run.createdAt;
    return now.getTime() - started.getTime() >= PROCESSING_STALL_MS;
  }
  return false;
}

/**
 * Stops every stalled run in scope (one handoff, or all of one owner's
 * handoffs) and returns how many it stopped. Called on page load and
 * before starting an analysis, so no background job is needed.
 *
 * - A stopped run that found something is PartiallyCompleted, like any run
 *   where some stages failed; one that found nothing is Failed.
 * - A run that found nothing gives its analysis back (developer decision,
 *   Dec 18): it produced nothing, and the stall was ours, not the
 *   designer's. Runs that fail with an error keep their analysis.
 * - The handoff leaves Analyzing the same way the pipeline moves it.
 */
export async function failStalledRuns(scope: { handoffId: string } | { ownerId: string }): Promise<number> {
  const now = new Date();
  const candidates = await db.analysisRun.findMany({
    where: {
      status: { in: ['Queued', 'Processing'] },
      createdAt: { lte: new Date(now.getTime() - Math.min(QUEUED_STALL_MS, PROCESSING_STALL_MS)) },
      ...('handoffId' in scope ? { handoffId: scope.handoffId } : { handoff: { ownerId: scope.ownerId } }),
    },
    include: { handoff: { select: { ownerId: true } } },
  });

  let stopped = 0;

  for (const run of candidates) {
    if (!isStalled(run, now)) continue;

    const foundSomething = await runFoundSomething(run.id, run.handoffId, run.createdAt);
    const status: AnalysisRunStatus = foundSomething ? 'PartiallyCompleted' : 'Failed';

    const outcome = await db.$transaction(async (tx) => {
      // The status filter makes this a no-op if the run finished (or was
      // stopped by another request) since it was read.
      const { count } = await tx.analysisRun.updateMany({
        where: { id: run.id, status: { in: ['Queued', 'Processing'] } },
        data: { status, completedAt: now, errorCode: STALLED_ERROR_CODE },
      });
      if (count === 0) return null;

      if (!foundSomething) {
        // Only refund within the cycle the run was charged to: a cycle that
        // started after it has its own count. A run that itself rolled the
        // cycle over sets billingCycleStart a moment after its createdAt
        // (lib/analysis.ts), hence the minute of slack.
        const refund = await tx.user.updateMany({
          where: {
            id: run.handoff.ownerId,
            analysisUsageCount: { gt: 0 },
            billingCycleStart: { lte: new Date(run.createdAt.getTime() + 60_000) },
          },
          data: { analysisUsageCount: { decrement: 1 } },
        });
        return { refunded: refund.count > 0 };
      }
      return { refunded: false };
    });

    if (!outcome) continue;
    stopped += 1;

    await moveHandoffOutOfAnalyzing(run.handoffId, run.id, status);

    logger.warn('analysis.run_stalled', {
      analysisRunId: run.id,
      handoffId: run.handoffId,
      previousStatus: run.status,
      status,
      refunded: outcome.refunded,
    });

    try {
      await enqueueNotification({ kind: 'analysis-run-finished', analysisRunId: run.id });
    } catch (error) {
      logger.error('analysis.stalled_notification_enqueue_failed', {
        analysisRunId: run.id,
        error: error instanceof Error ? error.message : 'unknown',
      });
    }
  }

  return stopped;
}

/**
 * Whether the run wrote anything before it stalled. Screens are only ever
 * analysed once, so anything this run produced is a component, responsive
 * rule or gap created after it was queued (specs and states hang off those
 * components).
 */
async function runFoundSomething(analysisRunId: string, handoffId: string, since: Date): Promise<boolean> {
  const [components, rules, issues] = await Promise.all([
    db.component.count({ where: { handoffId, createdAt: { gte: since } } }),
    db.responsiveRule.count({ where: { screen: { handoffId }, createdAt: { gte: since } } }),
    db.handoffIssue.count({ where: { sourceAnalysisRunId: analysisRunId } }),
  ]);
  return components + rules + issues > 0;
}

/** Mirrors the end of lib/ai/pipeline.ts runAnalysisPipeline. */
async function moveHandoffOutOfAnalyzing(handoffId: string, analysisRunId: string, status: AnalysisRunStatus) {
  if (status === 'PartiallyCompleted') {
    await db.handoff.updateMany({
      where: { id: handoffId, status: 'Analyzing' },
      data: { status: 'NeedsReview', readinessScore: null, readinessAlgorithmVersion: null },
    });
    return;
  }

  const hasEarlierSuccess =
    (await db.analysisRun.count({
      where: { handoffId, id: { not: analysisRunId }, status: { in: ['Completed', 'PartiallyCompleted'] } },
    })) > 0;

  if (!hasEarlierSuccess) {
    await db.handoff.updateMany({
      where: { id: handoffId, status: 'Analyzing' },
      data: { status: 'Draft', readinessScore: null, readinessAlgorithmVersion: null },
    });
    return;
  }

  const handoff = await db.handoff.findUnique({ where: { id: handoffId }, select: { status: true } });
  if (handoff?.status === 'Analyzing') {
    await recomputeHandoffReadiness(handoffId, 'Analyzing');
  }
}
