import type { Metadata } from 'next';

import { AuthLayout } from '@/components/marketing/AuthLayout';
import { findUsableResetToken } from '@/lib/password-reset';

import { ResetLinkExpired, ResetPasswordForm } from './ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Reset password — BuildBridge',
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;
  // Check the link before asking for a password, so nobody picks one only to
  // be told the link is dead. Saving checks it again (actions.ts).
  const resetToken = token ? await findUsableResetToken(token) : null;

  return (
    <AuthLayout>
      {token && resetToken ? <ResetPasswordForm token={token} /> : <ResetLinkExpired />}
    </AuthLayout>
  );
}
