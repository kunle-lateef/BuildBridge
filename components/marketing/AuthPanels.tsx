import Link from 'next/link';
import type { ReactNode } from 'react';

import { ArrowRight, Check, Lock } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { ACTIVE_HANDOFF_CAP } from '@/lib/plan-limits';

// Mirrors prisma/schema.prisma's `User.analysisQuota` default (see the
// pricing page, which keeps the same constant).
const FREE_ANALYSES_PER_MONTH = 5;

type Step = { title: string; body: string };

const SIGN_UP_STEPS: Step[] = [
  { title: 'Create your account', body: 'Name, email and a password.' },
  {
    title: 'Upload your finished screens',
    body: 'BuildBridge lists what it finds and says how it knows each value: Detected, Inferred or Suggested.',
  },
  { title: 'Answer the gaps, share one link', body: 'Once no critical gap is open, your developer gets a read-only link.' },
];

// Facts the reset flow already states: the email's subject line, the
// 1-hour link and what saving a new password does to other sessions.
const RESET_STEPS: Step[] = [
  { title: 'Enter your email', body: 'We send the reset link there.' },
  { title: 'Open the link', body: 'Look for “Reset your BuildBridge password”. It works for 1 hour.' },
  { title: 'Choose a new password', body: 'Saving it signs you in here and signs you out everywhere else.' },
];

const FREE_PLAN = [
  `${FREE_ANALYSES_PER_MONTH} analyses a month (unchanged re-runs don’t count)`,
  `${ACTIVE_HANDOFF_CAP.Free} active handoffs at a time`,
  'No card needed',
  'Developers never need an account',
];

const EYEBROW = 'text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-white/60';
const PANEL_HEADING = 'm-0 text-balance text-[36px] font-semibold leading-[44px] tracking-[-0.5px] text-white';

/**
 * The right half of every auth page (P1 proposal, `Redesign — 03 Auth`):
 * one dark panel, set 12px in from the edge with 16px corners. Only its
 * message changes per page. Hidden below lg, where the form stands alone.
 */
function AuthPanel({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  return (
    <aside aria-labelledby={labelledBy} className="hidden p-3 lg:flex">
      <div className="flex w-full items-center rounded-[16px] bg-[--color-text-primary]">
        <div className="mx-auto flex w-full max-w-[520px] flex-col gap-8 px-10 py-16">{children}</div>
      </div>
    </aside>
  );
}

function StepList({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {steps.map((step, index) => (
        <li
          key={step.title}
          aria-current={index === current ? 'step' : undefined}
          className="flex gap-5 border-t border-white/10 py-4 first:border-t-0 first:pt-0"
        >
          <span
            className={cn(
              'w-11 shrink-0 text-[24px] font-semibold leading-9',
              index === current ? 'text-[#b9c6ff]' : 'text-white/45',
            )}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="flex flex-col gap-1.5 pt-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-[18px] font-semibold leading-7 text-white">{step.title}</span>
              {index === current && (
                <span className="rounded-full bg-[#b9c6ff]/[0.16] px-2 py-0.5 text-[12px] font-medium leading-4 text-[#dbe2ff]">
                  You’re here
                </span>
              )}
            </span>
            <span className="text-[14px] leading-5 text-white/70">{step.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Sign up: what happens after the form, and what the free plan includes. */
export function StepsPanel() {
  return (
    <AuthPanel labelledBy="next-steps">
      <div className="flex flex-col gap-2.5">
        <span className={EYEBROW}>What happens next</span>
        <h2 id="next-steps" className={PANEL_HEADING}>
          Three steps to your first handoff
        </h2>
      </div>

      <StepList steps={SIGN_UP_STEPS} current={0} />

      <div className="flex flex-col gap-3.5 rounded-[16px] border border-white/10 bg-white/[0.06] p-6">
        <span className="flex items-center justify-between">
          <span className="text-[16px] font-semibold leading-6 text-white">Your free plan</span>
          <span className="text-[20px] font-semibold leading-7 text-white">$0</span>
        </span>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {FREE_PLAN.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-[14px] leading-5 text-white/85">
              <Check aria-hidden="true" size={16} className="shrink-0 text-[#b9c6ff]" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="m-0 flex flex-wrap items-center gap-2 text-[14px] leading-5 text-white/70">
        Prefer to look first?
        <Link
          href="/example"
          className="inline-flex items-center gap-1.5 rounded-[4px] font-medium text-[#b9c6ff] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[--color-text-primary]"
        >
          See an example handoff
          <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </p>
    </AuthPanel>
  );
}

/** Forgot / reset password: the three steps back in, with the current one marked. */
export function ResetPanel({ current }: { current: 0 | 1 | 2 }) {
  return (
    <AuthPanel labelledBy="reset-steps">
      <div className="flex flex-col gap-2.5">
        <span className={EYEBROW}>Resetting your password</span>
        <h2 id="reset-steps" className={PANEL_HEADING}>
          Three steps back in
        </h2>
      </div>
      <StepList steps={RESET_STEPS} current={current} />
    </AuthPanel>
  );
}

/** Sign in: for the developer who lands here by mistake. */
export function DeveloperPanel() {
  return (
    <AuthPanel labelledBy="developer-note">
      <div className="flex flex-col gap-4">
        <span className={EYEBROW}>Are you the developer?</span>
        <h2 id="developer-note" className={PANEL_HEADING}>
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
    </AuthPanel>
  );
}
