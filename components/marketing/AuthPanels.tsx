import Link from 'next/link';

import { ArrowRight, Check, Lock } from '@/components/ui/icons';
import { ACTIVE_HANDOFF_CAP } from '@/lib/plan-limits';

// Mirrors prisma/schema.prisma's `User.analysisQuota` default (see the
// pricing page, which keeps the same constant).
const FREE_ANALYSES_PER_MONTH = 5;

const STEPS: { title: string; body: string }[] = [
  { title: 'Create your account', body: 'Name, email and a password.' },
  {
    title: 'Upload your finished screens',
    body: 'BuildBridge lists what it finds and says how it knows each value: Detected, Inferred or Suggested.',
  },
  { title: 'Answer the gaps, share one link', body: 'Once no critical gap is open, your developer gets a read-only link.' },
];

const FREE_PLAN = [
  `${FREE_ANALYSES_PER_MONTH} analyses a month (unchanged re-runs don’t count)`,
  `${ACTIVE_HANDOFF_CAP.Free} active handoffs at a time`,
  'No card needed',
  'Developers never need an account',
];

/**
 * Sign up's right half (redesign `03 — Auth`, locked): what happens after
 * the form, and what the free plan includes. Text only, no product images.
 */
export function StepsPanel() {
  return (
    <aside aria-labelledby="next-steps" className="hidden border-l border-[--color-border] bg-[--color-background] lg:flex lg:items-center">
      <div className="mx-auto flex w-full max-w-[500px] flex-col gap-8 px-10 py-16">
        <div className="flex flex-col gap-2.5">
          <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">What happens next</span>
          <h2 id="next-steps" className="m-0 text-[36px] font-semibold leading-[44px] tracking-[-0.5px] text-[--color-text-primary]">
            Three steps to your first handoff
          </h2>
        </div>

        <ol className="m-0 flex list-none flex-col p-0">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-5 border-t border-[--color-border] py-4 first:border-t-0 first:pt-0">
              <span className={index === 0 ? 'w-11 shrink-0 text-[24px] font-semibold leading-9 text-[--color-primary]' : 'w-11 shrink-0 text-[24px] font-semibold leading-9 text-[--color-text-secondary]'}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex flex-col gap-1.5 pt-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[18px] font-semibold leading-7 text-[--color-text-primary]">{step.title}</span>
                  {index === 0 && (
                    <span className="rounded-full bg-[--color-primary-light] px-2 py-0.5 text-[12px] font-medium leading-4 text-[--color-primary]">
                      You’re here
                    </span>
                  )}
                </span>
                <span className="text-[14px] leading-5 text-[--color-text-body]">{step.body}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3.5 rounded-[16px] border border-[--color-border] bg-white p-6">
          <span className="flex items-center justify-between">
            <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">Your free plan</span>
            <span className="text-[20px] font-semibold leading-7 text-[--color-text-primary]">$0</span>
          </span>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {FREE_PLAN.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-[14px] leading-5 text-[--color-text-body]">
                <Check aria-hidden="true" size={16} className="shrink-0 text-[--color-primary]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="m-0 flex flex-wrap items-center gap-2 text-[14px] leading-5 text-[--color-text-secondary]">
          Prefer to look first?
          <Link href="/example" className="inline-flex items-center gap-1.5 rounded-[4px] font-medium text-[--color-primary] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2">
            See an example handoff
            <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </p>
      </div>
    </aside>
  );
}

/**
 * Sign in's right half (redesign `03 — Auth`, locked): for the developer
 * who lands here by mistake. Dark, like the developer side everywhere else.
 */
export function DeveloperPanel() {
  return (
    <aside aria-labelledby="developer-note" className="hidden bg-[--color-text-primary] lg:flex lg:items-center">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-8 px-10 py-16">
        <div className="flex flex-col gap-4">
          <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-white/60">Are you the developer?</span>
          <h2 id="developer-note" className="m-0 text-[36px] font-semibold leading-[44px] tracking-[-0.5px] text-white">
            You don’t need an account.
          </h2>
          <p className="m-0 max-w-[480px] text-[16px] leading-6 text-white/[0.72]">
            Open the link the designer sent you. It works in any browser, read-only, with nothing to sign up for.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <span aria-hidden="true" className="flex items-center gap-2 rounded-[8px] border border-white/10 bg-white/[0.06] px-4 py-3 font-mono text-[13px] leading-[18px] text-white/85">
            <Lock size={13} className="shrink-0 text-white/60" />
            build-bridge-alpha.vercel.app/share/…
          </span>
          <span className="text-[12px] leading-4 tracking-[0.2px] text-white/60">
            Lost the link? Ask the designer to send it again; links can be revoked or set to expire.
          </span>
        </div>
      </div>
    </aside>
  );
}
