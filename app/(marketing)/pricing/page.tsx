import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { PlanFinder } from '@/components/marketing/PlanFinder';
import { SectionEyebrow } from '@/components/marketing/SectionEyebrow';
import { buttonVariants } from '@/components/ui/Button';
import { Check, ChevronRight, Lock } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { ACTIVE_HANDOFF_CAP } from '@/lib/plan-limits';

export const metadata: Metadata = {
  title: 'Pricing — BuildBridge',
  description: 'Limits on handoffs, never on people. Start free; developers who open a link never pay.',
};

// Mirrors prisma/schema.prisma's `User.analysisQuota` default. Kept as a
// constant here rather than read from Prisma, since a schema default isn't
// importable at runtime — update both together.
const FREE_ANALYSES_PER_MONTH = 5;

// No public contact address exists yet. While this is null the Team column
// and the plan finder show no button rather than one that goes nowhere.
const TEAM_CONTACT_HREF: string | null = null;

// Both plans include every feature; only the limits differ. These are listed
// once, under the plan cards, rather than as identical rows for each plan.
const INCLUDED = [
  'Re-runs on unchanged screens don’t count',
  'AI analysis with Detected / Inferred / Suggested labels',
  'Guided review, gap answers, readiness score',
  'Designer notes and developer flag replies',
  'Read-only share links, revocable',
  'Developers need no account or seat',
  'Archived handoffs keep working links',
];

const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: 'What counts as an analysis?',
    answer:
      'Running BuildBridge on a handoff’s screens. Running it again on a handoff that hasn’t changed reuses the last result and doesn’t use one.',
  },
  {
    question: 'Do developers need a plan?',
    answer: 'No. Developers open the share link in their browser. They don’t need an account, a seat or a plan.',
  },
  {
    question: `What happens when I reach ${ACTIVE_HANDOFF_CAP.Free} active handoffs?`,
    answer: 'Archive one to start another. Archived handoffs don’t count toward the limit, and their share links keep working.',
  },
];

/** Pricing — redesign `02 — Pricing` (refined P3). */
export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <MarketingHeader activePage="pricing" />
      <main className="flex flex-1 flex-col">
        <div className={cn(MARKETING_CONTAINER, 'grid grid-cols-1 items-center gap-12 pb-20 pt-16 lg:grid-cols-[minmax(0,560px)_minmax(0,600px)] lg:justify-between lg:gap-16 lg:pt-24')}>
          <div className="flex flex-col gap-6">
            <SectionEyebrow>Pricing</SectionEyebrow>
            <h1 className="m-0 text-[40px] font-semibold leading-[48px] tracking-[-1.5px] text-[--color-text-primary] sm:text-[60px] sm:leading-[72px]">
              Limits on handoffs, never on people.
            </h1>
            <p className="m-0 max-w-[480px] text-[16px] leading-6 text-[--color-text-body]">
              You’re limited by how many handoffs are in flight and how many analyses you run. Developers who open a link
              never pay, never sign up, never take a seat.
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-[14px] leading-5 text-[--color-text-body]">
              {['No card to start', 'Every feature in Free', 'Developers free'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check aria-hidden="true" size={14} className="text-[--color-primary]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <PlanFinder freeHandoffs={ACTIVE_HANDOFF_CAP.Free} freeAnalyses={FREE_ANALYSES_PER_MONTH} teamContactHref={TEAM_CONTACT_HREF} />
        </div>

        <section aria-labelledby="compare" className={cn(MARKETING_CONTAINER, 'flex flex-col gap-8 pb-24')}>
          <div className="flex flex-col gap-4">
            <SectionEyebrow>Compare plans</SectionEyebrow>
            <h2 id="compare" className="m-0 text-[28px] font-semibold leading-9 tracking-[-0.5px] text-[--color-text-primary]">
              Same features, different limits.
            </h2>
            <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">Both plans do everything BuildBridge does. Team raises the limits.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <PlanCard
              name="Free"
              price="$0"
              summary="For one designer getting handoffs right."
              limits={[
                <><strong className="font-semibold text-[--color-text-primary]">{FREE_ANALYSES_PER_MONTH}</strong> analyses each month</>,
                <><strong className="font-semibold text-[--color-text-primary]">{ACTIVE_HANDOFF_CAP.Free}</strong> active handoffs at a time</>,
                'Everything else included',
              ]}
              highlighted
            >
              <Link href="/sign-up" className={cn(buttonVariants({ variant: 'primary', size: 'md' }), 'self-start')}>
                Start a handoff
              </Link>
            </PlanCard>
            <PlanCard
              name="Team"
              price="Set up with you"
              summary="For teams handing off several flows at once."
              limits={[
                <><strong className="font-semibold text-[--color-text-primary]">Analyses</strong> set with you</>,
                <><strong className="font-semibold text-[--color-text-primary]">Up to {ACTIVE_HANDOFF_CAP.Paid}</strong> active handoffs at a time</>,
                'Everything else included',
              ]}
            >
              {TEAM_CONTACT_HREF ? (
                <Link href={TEAM_CONTACT_HREF} className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'self-start')}>
                  Talk to us
                </Link>
              ) : (
                <p className="m-0 text-[12px] leading-4 text-[--color-text-secondary]">
                  Not open for sign-up yet. Start on Free; moving to Team later keeps your handoffs and share links as they are.
                </p>
              )}
            </PlanCard>
          </div>
          <details className="group border-t border-[--color-border] pt-5">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-[4px] text-[16px] font-medium leading-6 text-[--color-primary] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[--color-primary] [&::-webkit-details-marker]:hidden">
              <ChevronRight aria-hidden="true" size={16} className="transition-transform group-open:rotate-90 motion-reduce:transition-none" />
              What’s included in both plans
            </summary>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-x-6 gap-y-3 p-0 md:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item} className="flex gap-2.5 text-[16px] leading-6 text-[--color-text-body]">
                  <Check aria-hidden="true" size={16} className="mt-1 shrink-0 text-[--color-primary]" />
                  {item}
                </li>
              ))}
            </ul>
          </details>
        </section>

        <section aria-labelledby="for-developers" className="bg-[--color-text-primary]">
          <div className={cn(MARKETING_CONTAINER, 'grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16')}>
            <div className="flex flex-col gap-4">
              <SectionEyebrow onDark>For developers</SectionEyebrow>
              <h2 id="for-developers" className="m-0 flex flex-wrap items-baseline gap-x-3 text-white">
                <span className="text-[56px] font-semibold leading-[64px] tracking-[-1.5px]">$0</span>
                <span className="text-[20px] font-semibold leading-7">always. No account, no seat.</span>
              </h2>
              <p className="m-0 max-w-[460px] text-[16px] leading-6 text-white/[0.72]">
                The designer shares one read-only link. Developers open it in any browser, flag what looks wrong and tick
                off what they’ve built.
              </p>
            </div>
            <div aria-hidden="true" className="flex flex-col gap-3 rounded-[16px] border border-white/10 bg-white/[0.05] p-5">
              <span className="flex items-center gap-2 rounded-[8px] bg-white/[0.06] px-3 py-2.5 font-mono text-[13px] leading-[18px] text-white/85">
                <Lock size={13} className="shrink-0 text-white/60" />
                <span className="truncate">build-bridge-alpha.vercel.app/share/7f3kq9</span>
              </span>
              <span className="flex flex-wrap gap-2">
                {['Read-only', 'No sign-up', 'Revocable'].map((pill) => (
                  <span key={pill} className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium leading-4 text-white/85">
                    {pill}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="pricing-questions" className={cn(MARKETING_CONTAINER, 'grid grid-cols-1 gap-10 py-24 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-24')}>
          <div className="flex flex-col gap-4">
            <SectionEyebrow>Questions</SectionEyebrow>
            <h2 id="pricing-questions" className="m-0 text-[28px] font-semibold leading-9 tracking-[-0.5px] text-[--color-text-primary] sm:text-[36px] sm:leading-[44px]">
              Questions about plans
            </h2>
            <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
              Billing isn’t self-service yet. To move to Team, we switch your account; your handoffs and share links stay
              exactly as they are.
            </p>
          </div>
          <ol className="m-0 flex list-none flex-col border-t border-[--color-text-primary] p-0">
            {QUESTIONS.map((item, index) => (
              <li key={item.question} className="grid grid-cols-[40px_minmax(0,1fr)] gap-2 border-b border-[--color-border] py-7 sm:grid-cols-[56px_minmax(0,1fr)]">
                <span aria-hidden="true" className="pt-1 font-mono text-[13px] leading-[18px] text-[--color-primary]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex max-w-[560px] flex-col gap-2.5">
                  <h3 className="m-0 text-[18px] font-semibold leading-7 text-[--color-text-primary]">{item.question}</h3>
                  <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">{item.answer}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

function PlanCard({
  name,
  price,
  summary,
  limits,
  highlighted = false,
  children,
}: {
  name: string;
  price: string;
  summary: string;
  limits: ReactNode[];
  highlighted?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 rounded-[16px] p-6 sm:p-7',
        highlighted
          ? 'border-[1.5px] border-[color-mix(in_srgb,var(--color-primary)_30%,white)] bg-[color-mix(in_srgb,var(--color-primary-light)_55%,white)]'
          : 'border border-[--color-border] bg-white',
      )}
    >
      <div className="flex flex-col gap-2">
        <h3 className={cn('m-0 text-[14px] font-medium leading-5', highlighted ? 'text-[--color-primary]' : 'text-[--color-text-primary]')}>{name}</h3>
        <p className={cn('m-0 font-semibold tracking-[-0.5px] text-[--color-text-primary]', price.length > 4 ? 'text-[24px] leading-8' : 'text-[32px] leading-10')}>{price}</p>
        <p className="m-0 text-[14px] leading-5 text-[--color-text-body]">{summary}</p>
      </div>
      <hr className="m-0 border-0 border-t border-[--color-border]" />
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {limits.map((limit, index) => (
          <li key={index} className="flex items-baseline gap-2.5 text-[16px] leading-6 text-[--color-text-body]">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 -translate-y-0.5 rounded-full bg-[--color-text-primary]" />
            <span>{limit}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col">{children}</div>
    </div>
  );
}
