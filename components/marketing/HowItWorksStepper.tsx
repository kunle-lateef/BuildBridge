'use client';

import Image from 'next/image';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { Check, Lock } from '@/components/ui/icons';
import { ProvenanceBadge } from '@/components/ui/ProvenanceBadge';
import { ReviewStatusBadge } from '@/components/ui/ReviewStatusBadge';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { cn } from '@/lib/cn';
import { CHECKOUT_REGIONS, EXAMPLE_SCREEN_SIZE, type Region } from '@/lib/example/screens';

type Step = { name: string; who: 'You' | 'BuildBridge' | 'Your developer'; title: string; body: string };

const STEPS: Step[] = [
  { name: 'Upload', who: 'You', title: 'Upload', body: 'Add the finished screens, from Figma or anywhere else.' },
  { name: 'Analyze', who: 'BuildBridge', title: 'Analyze', body: 'BuildBridge reads each screen and lists components, specs and states, each labelled with how it knows.' },
  { name: 'Detect gaps', who: 'BuildBridge', title: 'Detect gaps', body: 'Missing states, unclear breakpoints and incomplete specs are listed with a severity, pinned to where they are on the screen.' },
  { name: 'Review', who: 'You', title: 'Review', body: 'You confirm, change or reject each finding. Nothing is decided for you.' },
  { name: 'Resolve', who: 'You', title: 'Resolve', body: 'Answer the gaps. An open critical gap keeps the handoff from being ready.' },
  { name: 'Handoff', who: 'Your developer', title: 'Handoff', body: 'Share one read-only link. Your developer sees only what you decided.' },
];

const PINS: { n: number; region: Region }[] = [
  { n: 1, region: CHECKOUT_REGIONS.payButton },
  { n: 2, region: CHECKOUT_REGIONS.orderSummary },
];

/**
 * The six-step stepper (redesign `01 — How it works`, skills pass). Tabs are
 * real tabs: arrow keys move between them, nothing advances on its own.
 * The stage always shows the public example's real Checkout screen; each
 * step changes the panel beside it.
 */
export function HowItWorksStepper() {
  const [active, setActive] = useState(2);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (active + delta + STEPS.length) % STEPS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  const step = STEPS[active] ?? STEPS[0];
  if (!step) return null;

  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label="How a handoff comes together" onKeyDown={onKeyDown} className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {STEPS.map((s, index) => {
          const isActive = index === active;
          const isDone = index < active;
          return (
            <button
              key={s.name}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`how-tab-${index}`}
              aria-selected={isActive}
              aria-controls="how-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(index)}
              className="flex min-h-11 flex-col gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2"
            >
              <span className={cn('h-[3px] w-full rounded-full', isDone || isActive ? 'bg-[--color-primary]' : 'bg-[--color-border]')} />
              <span className="flex items-center gap-2">
                {isDone ? (
                  <Check aria-hidden="true" size={14} className="text-[--color-primary]" />
                ) : (
                  <span className={cn('font-mono text-[13px] leading-[18px]', isActive ? 'text-[--color-primary]' : 'text-[--color-text-muted]')}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                )}
                <span className={cn('text-[14px] font-medium leading-5', isActive ? 'text-[--color-text-primary]' : isDone ? 'text-[--color-text-body]' : 'text-[--color-text-secondary]')}>
                  {s.name}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="how-panel"
        role="tabpanel"
        aria-labelledby={`how-tab-${active}`}
        className="grid grid-cols-1 gap-8 rounded-[20px] bg-[--color-surface] p-5 sm:p-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-12"
      >
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2">
              <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">
                Step {String(active + 1).padStart(2, '0')}
              </span>
              <span className="rounded-full bg-[--color-primary-light] px-2.5 py-0.5 text-[12px] font-medium leading-4 text-[--color-primary]">{step.who}</span>
            </span>
            <span className="text-[28px] font-semibold leading-9 tracking-[-0.5px] text-[--color-text-primary]">{step.title}</span>
            <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">{step.body}</p>
          </div>
          <StepDetail active={active} />
        </div>

        <figure className="m-0 flex flex-col items-center gap-3">
          <div className="w-full max-w-[440px] overflow-hidden rounded-[12px] border border-[--color-border] bg-white shadow-[0_16px_40px_-8px_rgba(15,23,42,0.10)]">
            <div aria-hidden="true" className="flex items-center gap-3 border-b border-[--color-border] bg-[--color-background] px-3 py-2">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-[--color-border]" />
                <span className="h-2 w-2 rounded-full bg-[--color-border]" />
                <span className="h-2 w-2 rounded-full bg-[--color-border]" />
              </span>
              <span className="mx-auto rounded-[6px] bg-white px-3 py-0.5 font-mono text-[12px] leading-4 text-[--color-text-secondary]">checkout.example</span>
            </div>
          <div className="relative">
            <Image
              src="/example/checkout.png"
              alt="The example handoff’s Checkout screen"
              width={EXAMPLE_SCREEN_SIZE.width}
              height={EXAMPLE_SCREEN_SIZE.height}
              className="h-auto w-full"
            />
            {active >= 2 &&
              PINS.map(({ n, region }) => (
                <span
                  key={n}
                  aria-hidden="true"
                  // Neutral on purpose: provenance colour belongs to ProvenanceBadge alone.
                  className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-[--color-text-primary] bg-white text-[12px] font-semibold leading-4 text-[--color-text-primary] shadow-[0_2px_6px_rgba(15,23,42,0.18)]"
                  style={pinPosition(region)}
                >
                  {n}
                </span>
              ))}
          </div>
          </div>
          <figcaption className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
            The public example’s Checkout screen. Open it from “See an example handoff”.
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

function StepDetail({ active }: { active: number }) {
  if (active === 0) {
    return (
      <Card>
        <span className="text-[12px] font-medium leading-4 text-[--color-text-secondary]">4 screens uploaded</span>
        {['Cart', 'Checkout', 'Processing', 'Confirmation'].map((name) => (
          <span key={name} className="flex items-center justify-between text-[14px] leading-5 text-[--color-text-body]">
            {name}
            <Check aria-hidden="true" size={14} className="text-[--color-text-secondary]" />
          </span>
        ))}
      </Card>
    );
  }
  if (active === 1) {
    return (
      <Card>
        <span className="text-[12px] font-medium leading-4 text-[--color-text-secondary]">Pay button</span>
        <ValueRow property="Corner radius" value="8px"><ProvenanceBadge provenance="Detected" /></ValueRow>
        <ValueRow property="Hover" value="darkens 8%"><ProvenanceBadge provenance="Inferred" /></ValueRow>
        <ValueRow property="Loading" value="Spinner only"><ProvenanceBadge provenance="Suggested" /></ValueRow>
      </Card>
    );
  }
  if (active === 2) {
    return (
      <div className="flex flex-col gap-3">
        <GapCard n={1} severity="Critical" provenance="Inferred" title="No declined-card state" body="The design shows success only. What does the form do when the bank says no?" />
        <GapCard n={2} severity="High" provenance="Suggested" title="Tablet breakpoint undefined" body="Summary sits beside the form on desktop and below it on mobile. 768px is never shown." />
        <span className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">An open critical gap keeps the handoff from being ready.</span>
      </div>
    );
  }
  if (active === 3) {
    return (
      <Card>
        <ValueRow property="Corner radius" value="8px"><ReviewStatusBadge status="Confirmed" /></ValueRow>
        <ValueRow property="Focus ring" value="3px, offset 2"><ReviewStatusBadge status="Modified" /></ValueRow>
        <ValueRow property="Loading" value="Spinner only"><ReviewStatusBadge status="Rejected" /></ValueRow>
      </Card>
    );
  }
  if (active === 4) {
    return (
      <Card>
        <span className="flex items-center gap-2">
          <SeverityBadge severity="Critical" />
          <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">No declined-card state</span>
        </span>
        <span className="rounded-[8px] border-[1.5px] border-[--color-primary] bg-white px-3 py-2.5 text-[14px] leading-5 text-[--color-text-body]">
          Show “Your card was declined. Try another card.” above Pay. Keep the form filled in.
        </span>
        <span className="text-[12px] font-medium leading-4 text-[--color-text-body]">→ Answering this makes the handoff ready</span>
      </Card>
    );
  }
  return (
    <Card>
      <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">Ready to share</span>
      <span className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate rounded-[8px] border border-[--color-border] bg-[--color-background] px-3 py-2 font-mono text-[13px] leading-[18px] text-[--color-text-body]">
          build-bridge-alpha.vercel.app/share/…
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[--color-surface] px-2 py-1 text-[12px] font-medium leading-4 text-[--color-text-secondary]">
          <Lock aria-hidden="true" size={12} />
          Read-only
        </span>
      </span>
    </Card>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 rounded-[12px] border border-[--color-border] bg-white p-4">{children}</div>;
}

function ValueRow({ property, value, children }: { property: string; value: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-3 text-[14px] leading-5">
      <span className="w-28 shrink-0 text-[--color-text-secondary]">{property}</span>
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-[--color-text-primary]">{value}</span>
      {children}
    </span>
  );
}

function GapCard({ n, severity, provenance, title, body }: { n: number; severity: 'Critical' | 'High'; provenance: 'Inferred' | 'Suggested'; title: string; body: string }) {
  return (
    <div className="flex gap-3 rounded-[12px] border border-[--color-border] bg-white p-4">
      <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px] border-[--color-text-primary] text-[12px] font-semibold leading-4 text-[--color-text-primary]">
        {n}
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="flex flex-wrap items-center gap-1.5">
          <SeverityBadge severity={severity} />
          <ProvenanceBadge provenance={provenance} />
        </span>
        <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">{title}</span>
        <span className="text-[14px] leading-5 text-[--color-text-secondary]">{body}</span>
      </span>
    </div>
  );
}

// Pins sit in the screen's right margin, level with the component they point
// at, so they never cover its values. In % so they track the scaled image.
function pinPosition(region: Region) {
  return {
    left: 'calc(100% - 16px)',
    top: `${((region.y + region.height / 2) / EXAMPLE_SCREEN_SIZE.height) * 100}%`,
  };
}
