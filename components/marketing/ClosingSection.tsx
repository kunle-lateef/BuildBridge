import Link from 'next/link';
import type { ReactNode } from 'react';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { buttonVariants } from '@/components/ui/Button';
import { ArrowRight, Lock } from '@/components/ui/icons';
import { ProvenanceBadge } from '@/components/ui/ProvenanceBadge';
import { ReviewStatusBadge } from '@/components/ui/ReviewStatusBadge';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { cn } from '@/lib/cn';

const ANSWER = 'Show “Your card was declined. Try another card.” above Pay. Keep the form filled in and focus the card number.';

/**
 * The closing section — redesign `01 — Home` → Closing (skills pass): pick
 * your side. The designer card shows the gap being answered; the developer
 * card shows the same answer arriving on the share link. Both proofs are
 * pictures, labelled as an illustration underneath; the buttons are the only
 * controls.
 */
export function ClosingSection() {
  return (
    <section>
      <div className={cn(MARKETING_CONTAINER, 'flex flex-col gap-12 py-20 lg:py-28')}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,700px)_400px] lg:items-end lg:justify-between lg:gap-16">
          <h2 className="m-0 text-[32px] font-semibold leading-10 tracking-[-1.5px] text-[--color-text-primary] sm:text-[48px] sm:leading-[56px]">
            Give developers a handoff they don’t have to double‑check.
          </h2>
          <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
            Pick your side. Both start in the same place: one handoff, decided by the designer.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SideCard
            overline="I’m a designer"
            title="Start a handoff"
            body="Upload your finished screens, answer what’s missing, and share one link when it’s ready."
            cta={
              <Link href="/sign-up" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                Start a handoff
              </Link>
            }
          >
            <div className="flex flex-col gap-3 rounded-l-[12px] border border-r-0 border-[--color-border] bg-white p-5 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)]">
              <span className="flex items-center gap-2.5">
                <SeverityBadge severity="Critical" />
                <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">No declined-card state</span>
              </span>
              <span className="text-[14px] leading-5 text-[--color-text-secondary]">
                The design shows success only. What does the form do when the bank says no?
              </span>
              <span className="flex flex-col gap-1 rounded-[8px] border-[1.5px] border-[--color-primary] px-3.5 py-2.5">
                <span className="text-[12px] font-medium leading-4 text-[--color-primary]">Your answer</span>
                <span className="text-[14px] leading-5 text-[--color-text-primary]">{ANSWER}</span>
              </span>
            </div>
          </SideCard>

          <SideCard
            isDark
            overline="I’m a developer"
            title="See what you’d receive"
            body="Open an example handoff in your browser: decided values first, open questions clearly marked, nothing to sign up for."
            cta={
              <Link
                href="/example"
                className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'border-white bg-white hover:bg-white/90')}
              >
                See an example handoff
              </Link>
            }
          >
            <div className="flex flex-col overflow-hidden rounded-l-[12px] bg-white">
              <span className="flex items-center gap-2 border-b border-[--color-border] px-4 py-2.5 font-mono text-[13px] leading-[18px] text-[--color-text-body]">
                <Lock aria-hidden="true" size={13} className="shrink-0 text-[--color-text-secondary]" />
                <span className="truncate">build-bridge-alpha.vercel.app/share/7f3kq9</span>
              </span>
              <span className="flex items-center gap-2 border-b border-[--color-border] bg-[--color-background] px-4 py-2 text-[12px] font-medium leading-4 text-[--color-text-primary]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[--color-text-primary]" />
                Decided · Pay button
              </span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-[--color-border] px-4 py-3 text-[14px] leading-5">
                <span className="w-28 shrink-0 text-[--color-text-secondary]">Corner radius</span>
                <span className="flex-1 font-mono text-[13px] text-[--color-text-primary]">8px</span>
                <ProvenanceBadge provenance="Detected" />
                <ReviewStatusBadge status="Confirmed" />
              </span>
              <span className="flex flex-col gap-1.5 px-4 py-3 text-[14px] leading-5">
                <span className="flex items-center gap-2.5">
                  <SeverityBadge severity="Critical" />
                  <span className="font-medium text-[--color-text-primary]">No declined-card state</span>
                </span>
                <span className="text-[--color-text-body]">Designer’s answer: {ANSWER}</span>
              </span>
            </div>
          </SideCard>
        </div>

        <p className="m-0 text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
          Illustration: the same gap, answered on the left and received on the right. The public example shows its gaps still open.
        </p>
      </div>
    </section>
  );
}

function SideCard({
  overline,
  title,
  body,
  cta,
  isDark = false,
  children,
}: {
  overline: string;
  title: string;
  body: string;
  cta: ReactNode;
  isDark?: boolean;
  children: ReactNode;
}) {
  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-[24px] border-[1.5px]',
        isDark ? 'border-transparent bg-[--color-text-primary]' : 'border-[--color-primary] bg-white',
      )}
    >
      <div className={cn('flex flex-col gap-5 p-6 sm:p-9', !isDark && 'border-b border-[--color-border]', isDark && 'border-b border-white/10')}>
        <span className="flex items-center justify-between gap-4">
          <span className={cn('text-[12px] font-semibold uppercase leading-4 tracking-[1.5px]', isDark ? 'text-white/60' : 'text-[--color-primary]')}>
            {overline}
          </span>
          <span
            aria-hidden="true"
            className={cn('grid h-9 w-9 place-items-center rounded-full', isDark ? 'bg-white/10 text-white' : 'bg-[--color-primary] text-white')}
          >
            <ArrowRight size={16} className="-rotate-45" />
          </span>
        </span>
        <h3 className={cn('m-0 text-[28px] font-semibold leading-9 tracking-[-0.5px] sm:text-[32px] sm:leading-10', isDark ? 'text-white' : 'text-[--color-text-primary]')}>
          {title}
        </h3>
        <p className={cn('m-0 max-w-[440px] text-[16px] leading-6', isDark ? 'text-white/[0.72]' : 'text-[--color-text-body]')}>{body}</p>
        <div className="pt-1">{cta}</div>
      </div>
      <figure aria-hidden="true" className={cn('m-0 flex-1 pb-8 pl-6 pt-7 sm:pl-9', !isDark && 'bg-[--color-background]')}>
        {children}
      </figure>
    </article>
  );
}
