import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockTx = {
  analysisRun: { updateMany: vi.fn() },
  user: { updateMany: vi.fn() },
};

const mockDb = {
  analysisRun: { findMany: vi.fn(), count: vi.fn() },
  component: { count: vi.fn() },
  responsiveRule: { count: vi.fn() },
  handoffIssue: { count: vi.fn() },
  handoff: { updateMany: vi.fn(), findUnique: vi.fn() },
  $transaction: vi.fn(async (callback: (tx: typeof mockTx) => unknown) => callback(mockTx)),
};

const mockEnqueueNotification = vi.fn();
const mockRecompute = vi.fn();

vi.mock('@/lib/db', () => ({ db: mockDb }));
vi.mock('@/lib/notification-queue', () => ({ enqueueNotification: mockEnqueueNotification }));
vi.mock('@/lib/readiness', () => ({ recomputeHandoffReadiness: mockRecompute }));
vi.mock('@/lib/logger', () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const { failStalledRuns, isStalled, PROCESSING_STALL_MS, QUEUED_STALL_MS, STALLED_ERROR_CODE } = await import(
  './stalled-runs'
);

const NOW = new Date('2026-12-18T12:00:00Z');
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

function stalledRun(overrides: Record<string, unknown> = {}) {
  return {
    id: 'run-1',
    handoffId: 'handoff-1',
    status: 'Processing',
    createdAt: minutesAgo(40),
    startedAt: minutesAgo(35),
    handoff: { ownerId: 'user-1' },
    ...overrides,
  };
}

describe('isStalled', () => {
  it('stops a Queued run only after 30 minutes', () => {
    expect(QUEUED_STALL_MS).toBe(30 * 60_000);
    expect(isStalled({ status: 'Queued', createdAt: minutesAgo(29), startedAt: null }, NOW)).toBe(false);
    expect(isStalled({ status: 'Queued', createdAt: minutesAgo(30), startedAt: null }, NOW)).toBe(true);
  });

  it('stops a Processing run 20 minutes after it started, not after it was queued', () => {
    expect(PROCESSING_STALL_MS).toBe(20 * 60_000);
    expect(isStalled({ status: 'Processing', createdAt: minutesAgo(45), startedAt: minutesAgo(19) }, NOW)).toBe(false);
    expect(isStalled({ status: 'Processing', createdAt: minutesAgo(45), startedAt: minutesAgo(20) }, NOW)).toBe(true);
  });

  it('never stops a finished run', () => {
    expect(isStalled({ status: 'Failed', createdAt: minutesAgo(999), startedAt: minutesAgo(999) }, NOW)).toBe(false);
    expect(isStalled({ status: 'Completed', createdAt: minutesAgo(999), startedAt: minutesAgo(999) }, NOW)).toBe(false);
  });
});

describe('failStalledRuns', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    mockDb.$transaction.mockImplementation(async (callback: (tx: typeof mockTx) => unknown) => callback(mockTx));
    mockTx.analysisRun.updateMany.mockResolvedValue({ count: 1 });
    mockTx.user.updateMany.mockResolvedValue({ count: 1 });
    mockDb.component.count.mockResolvedValue(0);
    mockDb.responsiveRule.count.mockResolvedValue(0);
    mockDb.handoffIssue.count.mockResolvedValue(0);
    mockDb.analysisRun.count.mockResolvedValue(0);
    mockEnqueueNotification.mockResolvedValue(undefined);
  });

  it('marks a stalled run that found nothing Failed, gives the analysis back and moves a never-analysed handoff to Draft', async () => {
    mockDb.analysisRun.findMany.mockResolvedValue([stalledRun()]);

    expect(await failStalledRuns({ handoffId: 'handoff-1' })).toBe(1);

    expect(mockTx.analysisRun.updateMany).toHaveBeenCalledWith({
      where: { id: 'run-1', status: { in: ['Queued', 'Processing'] } },
      data: { status: 'Failed', completedAt: NOW, errorCode: STALLED_ERROR_CODE },
    });
    expect(mockTx.user.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: 'user-1', analysisUsageCount: { gt: 0 } }),
        data: { analysisUsageCount: { decrement: 1 } },
      }),
    );
    expect(mockDb.handoff.updateMany).toHaveBeenCalledWith({
      where: { id: 'handoff-1', status: 'Analyzing' },
      data: { status: 'Draft', readinessScore: null, readinessAlgorithmVersion: null },
    });
    expect(mockEnqueueNotification).toHaveBeenCalledWith({ kind: 'analysis-run-finished', analysisRunId: 'run-1' });
  });

  it('marks a stalled run that found something PartiallyCompleted and keeps its analysis used', async () => {
    mockDb.analysisRun.findMany.mockResolvedValue([stalledRun()]);
    mockDb.component.count.mockResolvedValue(3);

    await failStalledRuns({ handoffId: 'handoff-1' });

    expect(mockTx.analysisRun.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'PartiallyCompleted' }) }),
    );
    expect(mockTx.user.updateMany).not.toHaveBeenCalled();
    expect(mockDb.handoff.updateMany).toHaveBeenCalledWith({
      where: { id: 'handoff-1', status: 'Analyzing' },
      data: { status: 'NeedsReview', readinessScore: null, readinessAlgorithmVersion: null },
    });
  });

  it('recomputes readiness from earlier findings when a re-run stalls after an earlier success', async () => {
    mockDb.analysisRun.findMany.mockResolvedValue([stalledRun()]);
    mockDb.analysisRun.count.mockResolvedValue(1);
    mockDb.handoff.findUnique.mockResolvedValue({ status: 'Analyzing' });

    await failStalledRuns({ handoffId: 'handoff-1' });

    expect(mockRecompute).toHaveBeenCalledWith('handoff-1', 'Analyzing');
    expect(mockDb.handoff.updateMany).not.toHaveBeenCalled();
  });

  it('leaves a run alone that is still within its limit', async () => {
    mockDb.analysisRun.findMany.mockResolvedValue([stalledRun({ startedAt: minutesAgo(5) })]);

    expect(await failStalledRuns({ handoffId: 'handoff-1' })).toBe(0);
    expect(mockDb.$transaction).not.toHaveBeenCalled();
  });

  it('does not refund or notify when the run finished between the read and the write', async () => {
    mockDb.analysisRun.findMany.mockResolvedValue([stalledRun()]);
    mockTx.analysisRun.updateMany.mockResolvedValue({ count: 0 });

    expect(await failStalledRuns({ handoffId: 'handoff-1' })).toBe(0);
    expect(mockTx.user.updateMany).not.toHaveBeenCalled();
    expect(mockDb.handoff.updateMany).not.toHaveBeenCalled();
    expect(mockEnqueueNotification).not.toHaveBeenCalled();
  });

  it('scopes an owner sweep to that owner’s handoffs', async () => {
    mockDb.analysisRun.findMany.mockResolvedValue([]);

    await failStalledRuns({ ownerId: 'user-1' });

    expect(mockDb.analysisRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ handoff: { ownerId: 'user-1' } }) }),
    );
  });
});
