import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockDb = {
  handoff: { findMany: vi.fn() },
  handoffIssue: { findMany: vi.fn() },
  analysisRun: { findMany: vi.fn() },
};

vi.mock('@/lib/db', () => ({ db: mockDb }));

const { getPortfolioInsights } = await import('./insights');

const ALL_CATEGORIES = [
  'VisualSpecifications',
  'Components',
  'ResponsiveBehavior',
  'InteractionStates',
  'EdgeCases',
  'Accessibility',
];

const fullSnapshot = (overrides: Record<string, number>) => {
  const categories = Object.fromEntries(ALL_CATEGORIES.map((category) => [category, 100]));
  Object.assign(categories, overrides);
  const values = Object.values(categories);
  return { overall: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length), version: 1, categories };
};

beforeEach(() => {
  vi.clearAllMocks();
  mockDb.handoffIssue.findMany.mockResolvedValue([]);
  mockDb.analysisRun.findMany.mockResolvedValue([]);
});

describe('getPortfolioInsights', () => {
  it('returns nothing to average when the user has no non-Archived handoffs', async () => {
    mockDb.handoff.findMany.mockResolvedValue([]);

    const result = await getPortfolioInsights('user-a');

    expect(result.handoffCount).toBe(0);
    expect(result.analyzedCount).toBe(0);
    expect(result.weakestCategory).toBeNull();
    expect(result.overallTrend).toEqual([]);
    expect(Object.values(result.categoryAverages).every((score) => score === 0)).toBe(true);
  });

  it('excludes Archived handoffs and the example', async () => {
    mockDb.handoff.findMany.mockResolvedValue([]);

    await getPortfolioInsights('user-a');

    expect(mockDb.handoff.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ownerId: 'user-a', status: { not: 'Archived' }, isExample: false } }),
    );
  });

  it('leaves handoffs with no readiness score out of every average', async () => {
    mockDb.handoff.findMany.mockResolvedValue([
      { id: 'analyzed', readinessScore: 88 },
      { id: 'draft', readinessScore: null },
      { id: 'failed', readinessScore: null },
    ]);
    mockDb.handoffIssue.findMany.mockResolvedValue([
      { handoffId: 'analyzed', severity: 'Critical', category: 'Accessibility', status: 'Open' }, // -40
    ]);

    const result = await getPortfolioInsights('user-a');

    expect(mockDb.handoffIssue.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { handoffId: { in: ['analyzed'] } } }),
    );
    expect(result.handoffCount).toBe(3);
    expect(result.analyzedCount).toBe(1);
    // Not (60 + 100 + 100) / 3: the two unanalyzed handoffs aren't counted as 100.
    expect(result.categoryAverages.Accessibility).toBe(60);
    expect(result.weakestCategory).toEqual({ category: 'Accessibility', averageScore: 60 });
  });

  it('returns an empty result without querying issues when nothing is analyzed yet', async () => {
    mockDb.handoff.findMany.mockResolvedValue([{ id: 'draft', readinessScore: null }]);

    const result = await getPortfolioInsights('user-a');

    expect(result.analyzedCount).toBe(0);
    expect(result.weakestCategory).toBeNull();
    expect(mockDb.handoffIssue.findMany).not.toHaveBeenCalled();
  });

  it('averages live scores across analyzed handoffs, overall and per category', async () => {
    mockDb.handoff.findMany.mockResolvedValue([
      { id: 'h1', readinessScore: 90 },
      { id: 'h2', readinessScore: 100 },
    ]);
    mockDb.handoffIssue.findMany.mockResolvedValue([
      { handoffId: 'h1', severity: 'Critical', category: 'Accessibility', status: 'Open' }, // h1 Accessibility 60, overall 93
      { handoffId: 'h1', severity: 'High', category: 'Components', status: 'Resolved' }, // resolved: no deduction
    ]);

    const result = await getPortfolioInsights('user-a');

    expect(result.categoryAverages.Accessibility).toBe(80);
    expect(result.categoryAverages.Components).toBe(100);
    expect(result.overallAverage).toBe(97); // (93 + 100) / 2, rounded
  });

  it('builds each trend point from every handoff at its latest analysis so far, oldest first', async () => {
    mockDb.handoff.findMany.mockResolvedValue([
      { id: 'h1', readinessScore: 90 },
      { id: 'h2', readinessScore: 90 },
    ]);
    mockDb.analysisRun.findMany.mockResolvedValue([
      { id: 'run-1', handoffId: 'h1', createdAt: new Date('2026-11-22T10:00:00Z'), readinessSnapshot: fullSnapshot({ Accessibility: 0 }) },
      { id: 'run-2', handoffId: 'h2', createdAt: new Date('2026-11-22T11:00:00Z'), readinessSnapshot: fullSnapshot({ Accessibility: 40 }) },
      { id: 'run-3', handoffId: 'h1', createdAt: new Date('2026-11-23T10:00:00Z'), readinessSnapshot: fullSnapshot({ Accessibility: 20 }) },
    ]);

    const result = await getPortfolioInsights('user-a');

    expect(mockDb.analysisRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ handoffId: { in: ['h1', 'h2'] } }), orderBy: { createdAt: 'asc' } }),
    );
    const accessibility = result.trend.Accessibility;
    expect(accessibility.map((point) => point.key)).toEqual(['run-1', 'run-2', 'run-3', 'now']);
    // run-1: h1 only (0). run-2: h1 0 and h2 40. run-3: h1 now 20, h2 still 40.
    expect(accessibility.map((point) => point.score)).toEqual([0, 20, 30, 100]);
    expect(accessibility.map((point) => point.handoffCount)).toEqual([1, 2, 2, 2]);
    expect(result.overallTrend.map((point) => point.handoffCount)).toEqual([1, 2, 2, 2]);
  });

  it('ends every trend at now, on the same numbers as the averages', async () => {
    mockDb.handoff.findMany.mockResolvedValue([{ id: 'h1', readinessScore: 93 }]);
    mockDb.handoffIssue.findMany.mockResolvedValue([
      { handoffId: 'h1', severity: 'Critical', category: 'Accessibility', status: 'Open' },
    ]);
    mockDb.analysisRun.findMany.mockResolvedValue([
      { id: 'run-1', handoffId: 'h1', createdAt: new Date('2026-11-22T10:00:00Z'), readinessSnapshot: fullSnapshot({ Accessibility: 0 }) },
    ]);

    const result = await getPortfolioInsights('user-a');

    const lastOverall = result.overallTrend.at(-1);
    expect(lastOverall).toMatchObject({ key: 'now', isNow: true, score: result.overallAverage });
    for (const category of ALL_CATEGORIES) {
      expect(result.trend[category as keyof typeof result.trend].at(-1)?.score).toBe(
        result.categoryAverages[category as keyof typeof result.categoryAverages],
      );
    }
  });

  it('skips runs whose snapshot is missing or malformed, and keeps only the most recent runs', async () => {
    mockDb.handoff.findMany.mockResolvedValue([{ id: 'h1', readinessScore: 100 }]);
    mockDb.analysisRun.findMany.mockResolvedValue([
      { id: 'bad', handoffId: 'h1', createdAt: new Date('2026-11-20T00:00:00Z'), readinessSnapshot: { nope: true } },
      ...[1, 2, 3].map((day) => ({
        id: `run-${day}`,
        handoffId: 'h1',
        createdAt: new Date(`2026-11-2${day}T00:00:00Z`),
        readinessSnapshot: fullSnapshot({}),
      })),
    ]);

    const result = await getPortfolioInsights('user-a', 2);

    expect(result.overallTrend.map((point) => point.key)).toEqual(['run-2', 'run-3', 'now']);
  });

  it('counts open Critical and High gaps per category on analyzed handoffs', async () => {
    mockDb.handoff.findMany.mockResolvedValue([{ id: 'h1', readinessScore: 50 }]);
    mockDb.handoffIssue.findMany.mockResolvedValue([
      { handoffId: 'h1', severity: 'Critical', category: 'Accessibility', status: 'Open' },
      { handoffId: 'h1', severity: 'High', category: 'Accessibility', status: 'InReview' },
      { handoffId: 'h1', severity: 'High', category: 'Accessibility', status: 'Resolved' },
      { handoffId: 'h1', severity: 'Medium', category: 'EdgeCases', status: 'Open' },
      { handoffId: 'h1', severity: 'High', category: 'EdgeCases', status: 'Open' },
    ]);

    const result = await getPortfolioInsights('user-a');

    expect(result.criticalOrHighCountByCategory.Accessibility).toBe(2);
    expect(result.criticalOrHighCountByCategory.EdgeCases).toBe(1);
    expect(result.criticalOrHighCountByCategory.Components).toBe(0);
  });

  it('always returns every readiness category as a key, never a partial object', async () => {
    mockDb.handoff.findMany.mockResolvedValue([{ id: 'h1', readinessScore: 100 }]);

    const result = await getPortfolioInsights('user-a');

    expect(Object.keys(result.categoryAverages).sort()).toEqual([...ALL_CATEGORIES].sort());
    expect(Object.keys(result.criticalOrHighCountByCategory).sort()).toEqual([...ALL_CATEGORIES].sort());
    expect(Object.keys(result.trend).sort()).toEqual([...ALL_CATEGORIES].sort());
  });
});
