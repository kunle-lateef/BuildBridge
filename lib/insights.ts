import { Prisma, type ReadinessCategory } from '@prisma/client';

import { db } from '@/lib/db';
import { calculateReadiness, READINESS_CATEGORIES } from '@/lib/readiness';

// ---------------------------------------------------------------------------
// Cross-handoff readiness insights
//
// Reuses calculateReadiness (lib/readiness.ts) per handoff rather than
// reinventing a parallel aggregation formula, so a portfolio-level number
// can never drift from the single-handoff score it's built from.
//
// Three rules keep every number on the Insights page in agreement:
// 1. Only analyzed handoffs count. A handoff with no readiness score (a draft,
//    or one whose analysis failed) has no issues yet, so calculateReadiness
//    would score it 100 everywhere and inflate every average.
// 2. Each trend point is the whole portfolio after one analysis: every
//    analyzed handoff counts at its latest snapshot so far. Plotting raw run
//    snapshots would join different handoffs into a line that never happened.
// 3. Every trend ends with a "now" point built from today's scores (the same
//    numbers as the averages), so the chart ends on the table's figures.
// ---------------------------------------------------------------------------

export type InsightsTrendPoint = {
  /** The analysis run the point follows, or 'now' for today's scores. */
  key: string;
  runDate: Date;
  score: number;
  /** How many handoffs this point averages. */
  handoffCount: number;
  isNow: boolean;
};

export type PortfolioInsights = {
  handoffCount: number;
  /** Handoffs with a readiness score; the only ones averaged. */
  analyzedCount: number;
  weakestCategory: { category: ReadinessCategory; averageScore: number } | null;
  overallAverage: number;
  categoryAverages: Record<ReadinessCategory, number>;
  criticalOrHighCountByCategory: Record<ReadinessCategory, number>;
  overallTrend: InsightsTrendPoint[];
  trend: Record<ReadinessCategory, InsightsTrendPoint[]>;
};

type Snapshot = { overall: number; categories: Partial<Record<ReadinessCategory, number>> };

function readSnapshot(value: Prisma.JsonValue | null): Snapshot | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const raw = (value as { categories?: unknown }).categories;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const categories: Partial<Record<ReadinessCategory, number>> = {};
  for (const category of READINESS_CATEGORIES) {
    const score = (raw as Record<string, unknown>)[category];
    if (typeof score === 'number') categories[category] = score;
  }
  const scores = Object.values(categories);
  if (scores.length === 0) return null;
  const overall = (value as { overall?: unknown }).overall;
  return {
    overall: typeof overall === 'number' ? overall : Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
    categories,
  };
}

const average = (scores: number[]) => Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);

const byCategory = <T>(make: () => T) =>
  Object.fromEntries(READINESS_CATEGORIES.map((category) => [category, make()])) as Record<ReadinessCategory, T>;

export async function getPortfolioInsights(userId: string, trendRunLimit = 10): Promise<PortfolioInsights> {
  const handoffs = await db.handoff.findMany({
    where: { ownerId: userId, status: { not: 'Archived' }, isExample: false },
    select: { id: true, readinessScore: true },
  });
  const analyzedIds = handoffs.filter((handoff) => handoff.readinessScore !== null).map((handoff) => handoff.id);

  const categoryAverages = byCategory(() => 0);
  const criticalOrHighCountByCategory = byCategory(() => 0);
  const trend = byCategory<InsightsTrendPoint[]>(() => []);
  const empty: PortfolioInsights = {
    handoffCount: handoffs.length,
    analyzedCount: 0,
    weakestCategory: null,
    overallAverage: 0,
    categoryAverages,
    criticalOrHighCountByCategory,
    overallTrend: [],
    trend,
  };
  if (analyzedIds.length === 0) return empty;

  // One query for every analyzed handoff's issues, grouped in memory —
  // calculateReadiness is the same pure function either way.
  const [allIssues, runs] = await Promise.all([
    db.handoffIssue.findMany({
      where: { handoffId: { in: analyzedIds } },
      select: { handoffId: true, severity: true, category: true, status: true },
    }),
    db.analysisRun.findMany({
      where: { handoffId: { in: analyzedIds }, readinessSnapshot: { not: Prisma.DbNull } },
      select: { id: true, handoffId: true, createdAt: true, readinessSnapshot: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const issuesByHandoffId = new Map<string, typeof allIssues>();
  for (const issue of allIssues) {
    const bucket = issuesByHandoffId.get(issue.handoffId);
    if (bucket) bucket.push(issue);
    else issuesByHandoffId.set(issue.handoffId, [issue]);
    if ((issue.severity === 'Critical' || issue.severity === 'High') && (issue.status === 'Open' || issue.status === 'InReview')) {
      criticalOrHighCountByCategory[issue.category] += 1;
    }
  }

  const live = analyzedIds.map((id) => calculateReadiness(issuesByHandoffId.get(id) ?? []));
  for (const category of READINESS_CATEGORIES) {
    categoryAverages[category] = average(live.map((readiness) => readiness.categories[category]));
  }
  const overallAverage = average(live.map((readiness) => readiness.overall));

  // Portfolio state after each analysis: each handoff at its latest snapshot so far.
  const latest = new Map<string, Snapshot>();
  const history: { key: string; runDate: Date; overall: InsightsTrendPoint; categories: Partial<Record<ReadinessCategory, InsightsTrendPoint>> }[] = [];
  for (const run of runs) {
    const snapshot = readSnapshot(run.readinessSnapshot);
    if (!snapshot) continue;
    latest.set(run.handoffId, snapshot);
    const snapshots = [...latest.values()];
    const point = (score: number, handoffCount: number): InsightsTrendPoint => ({
      key: run.id,
      runDate: run.createdAt,
      score,
      handoffCount,
      isNow: false,
    });
    const categories: Partial<Record<ReadinessCategory, InsightsTrendPoint>> = {};
    for (const category of READINESS_CATEGORIES) {
      const scores = snapshots.map((s) => s.categories[category]).filter((score): score is number => score !== undefined);
      if (scores.length > 0) categories[category] = point(average(scores), scores.length);
    }
    history.push({ key: run.id, runDate: run.createdAt, overall: point(average(snapshots.map((s) => s.overall)), snapshots.length), categories });
  }

  const recent = history.slice(-trendRunLimit);
  const now = new Date();
  const nowPoint = (score: number): InsightsTrendPoint => ({ key: 'now', runDate: now, score, handoffCount: analyzedIds.length, isNow: true });
  const overallTrend = [...recent.map((entry) => entry.overall), nowPoint(overallAverage)];
  for (const category of READINESS_CATEGORIES) {
    trend[category] = [
      ...recent.flatMap((entry) => (entry.categories[category] ? [entry.categories[category]] : [])),
      nowPoint(categoryAverages[category]),
    ];
  }

  const weakestCategory = READINESS_CATEGORIES.reduce<{ category: ReadinessCategory; averageScore: number } | null>(
    (weakest, category) =>
      !weakest || categoryAverages[category] < weakest.averageScore ? { category, averageScore: categoryAverages[category] } : weakest,
    null,
  );

  return {
    ...empty,
    analyzedCount: analyzedIds.length,
    weakestCategory,
    overallAverage,
    overallTrend,
    trend,
  };
}
