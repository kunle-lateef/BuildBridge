import Link from 'next/link';
import type { ReactNode } from 'react';

import { DeveloperPanel, StepsPanel } from '@/components/marketing/AuthPanels';
import { BrandMark } from '@/components/ui/BrandMark';
import { ArrowLeft } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

type AuthLayoutProps = {
  /** Shown as the form heading. Omit when the form renders its own (it changes after submit). */
  title?: string;
  description?: ReactNode;
  /** Redesign `03 — Auth`: Sign in shows the developer panel, Sign up the next-steps panel. */
  panel?: 'developer' | 'steps';
  children: ReactNode;
};

const BACK_LINK =
  'inline-flex items-center gap-1.5 rounded-[4px] text-[14px] leading-5 text-[--color-text-body] hover:text-[--color-text-primary] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2';

/**
 * The shell every auth page uses (redesign `03 — Auth`, locked). With a
 * panel: two equal halves, the form plain on white on the left. Without one
 * (forgot / reset password): the form in a centred card on the background.
 * Logo top left and "Back to home" in both. No marketing header or footer.
 */
export function AuthLayout({ title, description, panel, children }: AuthLayoutProps) {
  const form = (
    <>
      {title && <AuthHeading title={title} description={description} />}
      {children}
    </>
  );

  if (!panel) {
    return (
      <div className="flex min-h-screen flex-col bg-[--color-background] px-5 py-6 sm:px-12 sm:py-8">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="BuildBridge home">
            <BrandMark alt="BuildBridge" size={28} />
          </Link>
          <Link href="/" className={BACK_LINK}>
            <ArrowLeft aria-hidden="true" size={14} />
            Back to home
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="flex w-full max-w-[480px] flex-col gap-5 rounded-[16px] border border-[--color-border] bg-white p-6 sm:p-10">{form}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-12 sm:py-8">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="BuildBridge home">
            <BrandMark alt="BuildBridge" size={28} />
          </Link>
          <Link href="/" className={BACK_LINK}>
            <ArrowLeft aria-hidden="true" size={14} />
            Back to home
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="flex w-full max-w-[400px] flex-col gap-5">{form}</div>
        </main>
      </div>

      {panel === 'developer' && <DeveloperPanel />}
      {panel === 'steps' && <StepsPanel />}
    </div>
  );
}

export function AuthHeading({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 pb-1">
      <h1 className="m-0 text-[32px] font-semibold leading-10 tracking-[-0.5px] text-[--color-text-primary]">{title}</h1>
      {description && <p className="m-0 text-[16px] leading-6 text-[--color-text-secondary]">{description}</p>}
    </div>
  );
}

/** Figma's auth notice: tinted box, icon, a bold line and an optional detail line. */
export function AuthNotice({
  tone,
  icon,
  title,
  children,
}: {
  tone: 'error' | 'success' | 'info';
  icon: ReactNode;
  title?: string;
  children?: ReactNode;
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex gap-2.5 rounded-[8px] px-3.5 py-3 text-[14px] leading-5',
        tone === 'error' && 'bg-[--color-error-light]',
        tone === 'success' && 'bg-[--color-success-light]',
        tone === 'info' && 'bg-[--color-info-light]',
      )}
    >
      <span
        className={cn(
          'pt-0.5',
          tone === 'error' && 'text-[--color-error]',
          tone === 'success' && 'text-[--color-text-body]',
          tone === 'info' && 'text-[--color-info]',
        )}
      >
        {icon}
      </span>
      <span className="flex flex-col gap-0.5">
        {title && (
          <span
            className={cn(
              'font-medium',
              tone === 'error' && 'text-[--color-error]',
              tone === 'success' && 'text-[--color-text-body]',
              tone === 'info' && 'text-[--color-text-primary]',
            )}
          >
            {title}
          </span>
        )}
        {children && <span className="text-[--color-text-body]">{children}</span>}
      </span>
    </div>
  );
}
