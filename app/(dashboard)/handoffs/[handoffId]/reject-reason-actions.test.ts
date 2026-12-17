import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockDb = {
  designerDecision: { findUnique: vi.fn(), updateMany: vi.fn() },
};
const mockAuth = vi.fn();

vi.mock('@/lib/db', () => ({ db: mockDb }));
vi.mock('@/lib/auth', () => ({ auth: mockAuth }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/readiness', () => ({ recomputeHandoffReadiness: vi.fn() }));

const { recordRejectReason } = await import('./decision-actions');

const OWNER = 'user-1';

function decision(overrides: Record<string, unknown> = {}) {
  return {
    id: 'decision-1',
    handoffId: 'handoff-1',
    findingType: 'Specification',
    action: 'Reject',
    createdBy: OWNER,
    rejectReason: null,
    handoff: { ownerId: OWNER },
    ...overrides,
  };
}

describe('recordRejectReason — optional, once, never changes the decision', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ user: { id: OWNER } });
    mockDb.designerDecision.findUnique.mockResolvedValue(decision());
    mockDb.designerDecision.updateMany.mockResolvedValue({ count: 1 });
  });

  it('saves a value reason on the designer’s own Reject, only while none is set', async () => {
    const result = await recordRejectReason({ decisionId: 'decision-1', reason: 'WrongValue' });

    expect(result).toEqual({ ok: true, data: { decisionId: 'decision-1' } });
    expect(mockDb.designerDecision.updateMany).toHaveBeenCalledWith({
      where: { id: 'decision-1', rejectReason: null },
      data: { rejectReason: 'WrongValue' },
    });
  });

  it('accepts a gap reason on a gap and refuses a value reason there', async () => {
    mockDb.designerDecision.findUnique.mockResolvedValue(decision({ findingType: 'HandoffIssue' }));

    expect((await recordRejectReason({ decisionId: 'decision-1', reason: 'AIMisread' })).ok).toBe(true);

    const wrongList = await recordRejectReason({ decisionId: 'decision-1', reason: 'WrongValue' });
    expect(wrongList).toMatchObject({ ok: false, error: { code: 'invalid_input' } });
  });

  it('refuses a reason on anything but a Reject', async () => {
    mockDb.designerDecision.findUnique.mockResolvedValue(decision({ action: 'Confirm' }));

    const result = await recordRejectReason({ decisionId: 'decision-1', reason: 'NotNeeded' });

    expect(result).toMatchObject({ ok: false, error: { code: 'invalid_input' } });
    expect(mockDb.designerDecision.updateMany).not.toHaveBeenCalled();
  });

  it('refuses a reason that is not on either list', async () => {
    const result = await recordRejectReason({ decisionId: 'decision-1', reason: 'Because' });

    expect(result).toMatchObject({ ok: false, error: { code: 'invalid_input' } });
    expect(mockDb.designerDecision.findUnique).not.toHaveBeenCalled();
  });

  it('returns not found for another owner’s handoff or another person’s decision', async () => {
    mockDb.designerDecision.findUnique.mockResolvedValue(decision({ handoff: { ownerId: 'someone-else' } }));
    expect(await recordRejectReason({ decisionId: 'decision-1', reason: 'NotNeeded' })).toMatchObject({
      ok: false,
      error: { code: 'not_found' },
    });

    mockDb.designerDecision.findUnique.mockResolvedValue(decision({ createdBy: 'someone-else' }));
    expect(await recordRejectReason({ decisionId: 'decision-1', reason: 'NotNeeded' })).toMatchObject({
      ok: false,
      error: { code: 'not_found' },
    });
    expect(mockDb.designerDecision.updateMany).not.toHaveBeenCalled();
  });

  it('reports a conflict when a reason was already saved', async () => {
    mockDb.designerDecision.updateMany.mockResolvedValue({ count: 0 });

    const result = await recordRejectReason({ decisionId: 'decision-1', reason: 'NotNeeded' });

    expect(result).toMatchObject({ ok: false, error: { code: 'conflict' } });
  });

  it('requires a session', async () => {
    mockAuth.mockResolvedValue(null);

    const result = await recordRejectReason({ decisionId: 'decision-1', reason: 'NotNeeded' });

    expect(result.ok).toBe(false);
    expect(mockDb.designerDecision.findUnique).not.toHaveBeenCalled();
  });
});
