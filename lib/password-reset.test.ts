import { beforeEach, describe, expect, it, vi } from 'vitest';

import { hashSecureToken } from '@/lib/tokens';

const mockDb = { verificationToken: { findUnique: vi.fn() } };

vi.mock('@/lib/db', () => ({ db: mockDb }));

const { findUsableResetToken } = await import('./password-reset');

const inMinutes = (minutes: number) => new Date(Date.now() + minutes * 60 * 1000);

describe('findUsableResetToken', () => {
  beforeEach(() => vi.clearAllMocks());

  it('looks the token up by its hash, never the raw value', async () => {
    mockDb.verificationToken.findUnique.mockResolvedValue(null);
    await findUsableResetToken('raw-token');
    expect(mockDb.verificationToken.findUnique).toHaveBeenCalledWith({ where: { token: hashSecureToken('raw-token') } });
  });

  it('returns null for an unknown or already used token', async () => {
    mockDb.verificationToken.findUnique.mockResolvedValue(null);
    expect(await findUsableResetToken('gone')).toBeNull();
  });

  it('returns null for an expired token', async () => {
    mockDb.verificationToken.findUnique.mockResolvedValue({ identifier: 'a@b.test', token: 'h', expires: inMinutes(-1) });
    expect(await findUsableResetToken('old')).toBeNull();
  });

  it('returns the row for a token that can still be used', async () => {
    const row = { identifier: 'a@b.test', token: 'h', expires: inMinutes(30) };
    mockDb.verificationToken.findUnique.mockResolvedValue(row);
    expect(await findUsableResetToken('fresh')).toBe(row);
  });
});
