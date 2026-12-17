import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { PlanFinder } from '@/components/marketing/PlanFinder';
import { SectionEyebrow } from '@/components/marketing/SectionEyebrow';
import { buttonVariants } from '@/components/ui/Button';
import { Check, Lock } from '@/components/ui/icons';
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

type Cell = string | true;
const COMPARISON: { group: string; rows: { label: string; free: Cell; team: Cell }[] }[] = [
  {
    group: 'Limits',
    rows: [
      { label: 'Analyses each month', free: String(FREE_ANALYSES_PER_MONTH), team: 'Set with you' },
      { label: 'Active handoffs at a time', free: String(ACTIVE_HANDOFF_CAP.Free), team: `Up to ${ACTIVE_HANDOFF_CAP.Paid}` },
      { label: 'Re-runs on unchanged screens', free: 'Don’t count', team: 'Don’t count' },
    ],
  },
  {
    group: 'Included',
    rows: [
      { label: 'AI analysis with Detected / Inferred / Suggested labels', free: true, team: true },
      { label: 'Guided review, gap answers, readiness score', free: true, team: true },
      { label: 'Designer notes and developer flag replies', free: true, team: true },
    ],
  },
  {
    group: 'Sharing',
    rows: [
      { label: 'Read-only share links, revocable', free: true, team: true },
      { label: 'Developers need no account or seat', free: true, team: true },
      { label: 'Archived handoffs keep working links', free: true, team: true },
    ],
  },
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

const FREE_COLUMN = 'bg-[color-mix(in_srgb,var(--color-primary-light)_55%,white)] border-x-[1.5px] border-x-[color-mix(in_srgb,var(--color-primary)_30%,white)]';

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
              Free and Team, side by side
            </h2>
          </div>
          <div>
            <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[14px] leading-5">
              <colgroup>
                <col className="w-auto" />
                <col className="w-[104px] sm:w-[260px] lg:w-[320px]" />
                <col className="w-[104px] sm:w-[260px] lg:w-[320px]" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className="pb-6 align-top text-[12px] font-semibold uppercase tracking-[1.5px] text-[--color-text-secondary]">
                    Plans
                  </th>
                  <th scope="col" className={cn('rounded-t-[16px] border-t-[1.5px] border-t-[color-mix(in_srgb,var(--color-primary)_30%,white)] p-3 align-top font-normal sm:p-5', FREE_COLUMN)}>
                    <PlanHead name="Free" price="$0" summary="For one designer getting handoffs right.">
                      <Link href="/sign-up" className={cn(buttonVariants({ variant: 'primary', size: 'md' }), 'h-auto min-h-10 whitespace-normal py-2 text-center')}>
                        Start a handoff
                      </Link>
                    </PlanHead>
                  </th>
                  <th scope="col" className="p-3 align-top font-normal sm:p-5">
                    <PlanHead name="Team" price="Set up with you" summary="For teams handing off several flows at once.">
                      {TEAM_CONTACT_HREF ? (
                        <Link href={TEAM_CONTACT_HREF} className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'h-auto min-h-10 whitespace-normal py-2 text-center')}>
                          Talk to us
                        </Link>
                      ) : (
                        <span className="hidden max-w-[280px] text-[12px] leading-4 text-[--color-text-secondary] sm:block">Not open for sign-up yet. Start on Free; moving to Team later keeps your handoffs and share links as they are.</span>
                      )}
                    </PlanHead>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((group, groupIndex) => (
                  <Fragment key={group.group}>
                    <tr>
                      <th
                        scope="colgroup"
                        className="pb-3 pt-6 text-[12px] font-semibold uppercase tracking-[1.5px] text-[--color-text-secondary]"
                      >
                        {group.group}
                      </th>
                      <td className={FREE_COLUMN} />
                      <td />
                    </tr>
                    {group.rows.map((row, rowIndex) => {
                      const isLast = groupIndex === COMPARISON.length - 1 && rowIndex === group.rows.length - 1;
                      return (
                        <tr key={row.label}>
                          <th scope="row" className="border-t border-[--color-border] py-3.5 pr-4 font-normal text-[--color-text-body]">
                            {row.label}
                          </th>
                          <td className={cn('border-t border-[--color-border] px-3 py-3.5 sm:px-5 text-[--color-text-primary]', FREE_COLUMN, isLast && 'rounded-b-[16px] border-b-[1.5px] border-b-[color-mix(in_srgb,var(--color-primary)_30%,white)]')}>
                            <CellValue value={row.free} />
                          </td>
                          <td className="border-t border-[--color-border] px-3 py-3.5 sm:px-5 text-[--color-text-primary]">
                            <CellValue value={row.team} />
                          </td>
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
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

function PlanHead({ name, price, summary, children }: { name: string; price: string; summary: string; children: ReactNode }) {
  return (
    <span className="flex flex-col items-start gap-2">
      <span className={cn('text-[14px] font-medium leading-5', name === 'Free' ? 'text-[--color-primary]' : 'text-[--color-text-primary]')}>{name}</span>
      <span className="text-[20px] font-semibold leading-7 tracking-[-0.5px] text-[--color-text-primary] sm:text-[32px] sm:leading-10">{price}</span>
      <span className="hidden text-[14px] leading-5 text-[--color-text-body] sm:block">{summary}</span>
      <span className="pt-2">{children}</span>
    </span>
  );
}

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <>
        <Check aria-hidden="true" size={16} className="text-[--color-text-primary]" />
        <span className="sr-only">Included</span>
      </>
    );
  }
  return <span>{value}</span>;
}
