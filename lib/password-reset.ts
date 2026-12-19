import { db } from '@/lib/db';
import { hashSecureToken } from '@/lib/tokens';

/**
 * The reset token's row if it can still be used, else null: unknown, already
 * used (deleted on redeem) and expired all return null. Read-only, so the
 * reset page can call it on open without using the link up; the reset
 * action calls it again before changing the password.
 */
export async function findUsableResetToken(rawToken: string) {
  const record = await db.verificationToken.findUnique({ where: { token: hashSecureToken(rawToken) } });

  if (!record || record.expires.getTime() < Date.now()) return null;

  return record;
}
