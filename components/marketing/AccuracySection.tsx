import type { ReactNode } from 'react';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { Loader2 } from '@/components/ui/icons';
import { ProvenanceBadge } from '@/components/ui/ProvenanceBadge';
import { cn } from '@/lib/cn';
import type { ProvenanceType } from '@/lib/types';

// This section is the legend for the provenance system, so it is the one
// place outside ProvenanceBadge that draws the matching line styles
// (solid / dashed / dotted), always next to the badge itself.
const OUTLINE: Record<ProvenanceType, string> = {
  Detected: 'border-solid border-[--color-detected]',
  Inferred: 'border-dashed border-[--color-inferred]',
  Suggested: 'border-dotted border-[--color-ai-suggested]',
};

const LEGEND: { provenance: ProvenanceType; line: string; style: string; description: string }[] = [
  { provenance: 'Detected', line: 'border-solid border-[--color-detected]', style: 'solid', description: 'Read directly from the design.' },
  { provenance: 'Inferred', line: 'border-dashed border-[--color-inferred]', style: 'dashed', description: 'Reasoned from visual evidence, not explicitly shown.' },
  { provenance: 'Suggested', line: 'border-dotted border-[--color-ai-suggested]', style: 'dotted', description: 'A best guess where the design doesn’t say. You decide whether to keep it.' },
];

// The customer's own button, in their brand colour, not a BuildBridge token.
const CUSTOMER_BUTTON = 'bg-[#4F46E5]';
const CUSTOMER_BUTTON_HOVER = 'bg-[#4338CA]';

/**
 * "Every finding shows how sure it is" — redesign `01 — Home` → Accuracy
 * (skills pass). One real button from the example, measured on the left;
 * on the right its three states, each labelled with how BuildBridge knows.
 */
export function AccuracySection() {
  return (
    <section id="trust" className="scroll-mt-20">
      <div className={cn(MARKETING_CONTAINER, 'flex flex-col gap-12 py-20')}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,640px)_440px] lg:items-end lg:justify-between lg:gap-16">
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">Accuracy</span>
            <h2 className="m-0 text-[32px] font-semibold leading-10 tracking-[-1px] text-[--color-text-primary] sm:text-[48px] sm:leading-[56px]">
              Every finding shows how sure it is
            </h2>
          </div>
          <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
            BuildBridge isn’t always certain, so every value says how it knows. The label stays visible everywhere,
            including your developer’s link.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 rounded-[24px] bg-[--color-surface] p-5 sm:p-10 lg:grid-cols-2 lg:gap-20">
          <figure className="m-0 flex flex-col gap-4">
            <div className="flex flex-col gap-4 rounded-[14px] border border-[--color-border] bg-white p-6 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)] sm:p-9">
              <div aria-hidden="true" className="flex flex-col gap-4 opacity-60">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[20px] font-semibold leading-7 text-[--color-text-primary]">Checkout</span>
                  <span className="text-[12px] leading-4 text-[--color-text-secondary]">Step 2 of 3 · Payment</span>
                </span>
                <FakeField label="Card number" placeholder="Enter card number" />
                <span className="grid grid-cols-2 gap-4">
                  <FakeField label="Expiry" placeholder="MM / YY" />
                  <FakeField label="CVC" placeholder="123" />
                </span>
              </div>
              <div className="relative mt-8 pr-8">
                <span aria-hidden="true" className="absolute -top-7 left-0 rounded-[4px] bg-[--color-detected] px-1.5 py-0.5 font-mono text-[12px] leading-4 text-white">8px</span>
                <span className={cn('flex h-14 items-center justify-center rounded-[8px] text-[14px] font-semibold leading-5 text-white', CUSTOMER_BUTTON)}>
                  Pay $43.45
                </span>
                <span aria-hidden="true" className="absolute right-2 top-0 h-14 border-x-0 border-y border-[--color-detected] px-1">
                  <span className="block h-full w-px bg-[--color-detected]" />
                </span>
                <span aria-hidden="true" className="absolute -bottom-7 right-0 rounded-[4px] bg-[--color-detected] px-1.5 py-0.5 font-mono text-[12px] leading-4 text-white">56</span>
              </div>
              <span aria-hidden="true" className="mt-2 text-[12px] leading-4 text-[--color-text-secondary] opacity-60">
                Payments are encrypted. You won’t be charged until you confirm.
              </span>
            </div>
            <figcaption className="flex flex-wrap items-center gap-2 text-[14px] leading-5 text-[--color-text-body]">
              <ProvenanceBadge provenance="Detected" />
              Corner radius 8px and height 56px, read from the screen
            </figcaption>
          </figure>

          <figure className="m-0 flex flex-col gap-4">
            <div className="flex flex-col rounded-[14px] border border-[--color-border] bg-white p-5 sm:p-6">
              <span className="pb-3 text-[12px] font-medium leading-4 text-[--color-text-secondary]">Pay button · states</span>
              <StateRow state="Default" provenance="Detected" note="Drawn on Checkout.">
                <span className={cn('flex h-11 items-center justify-center rounded-[8px] text-[14px] font-semibold text-white', CUSTOMER_BUTTON)}>Pay $43.45</span>
              </StateRow>
              <StateRow state=":hover" provenance="Inferred" note="Not drawn. Darkens 8%, reasoned from the design.">
                <span className={cn('flex h-11 items-center justify-center rounded-[8px] text-[14px] font-semibold text-white', CUSTOMER_BUTTON_HOVER)}>Pay $43.45</span>
              </StateRow>
              <StateRow state="loading" provenance="Suggested" note="Not in the design. Spinner only, button keeps its size. A best guess; you decide.">
                <span className={cn('flex h-11 items-center justify-center rounded-[8px] text-white opacity-40', CUSTOMER_BUTTON)}>
                  <Loader2 aria-hidden="true" size={18} />
                  <span className="sr-only">Pay button, loading</span>
                </span>
              </StateRow>
            </div>
            <figcaption className="text-[14px] leading-5 text-[--color-text-body]">
              Hover and loading are never drawn. BuildBridge still lists them, and says so.
            </figcaption>
          </figure>
        </div>

        <ul className="m-0 grid list-none grid-cols-1 gap-8 p-0 md:grid-cols-3 md:gap-10">
          {LEGEND.map((item) => (
            <li key={item.provenance} className="flex flex-col gap-3">
              <span className="flex items-center gap-3">
                <span aria-hidden="true" className={cn('w-10 border-t-2', item.line)} />
                <ProvenanceBadge provenance={item.provenance} />
                <span className="text-[14px] leading-5 text-[--color-text-secondary]">{item.style}</span>
              </span>
              <span className="text-[16px] leading-6 text-[--color-text-body]">{item.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FakeField({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <span className="flex flex-col gap-1.5">
      <span className="text-[12px] leading-4 text-[--color-text-secondary]">{label}</span>
      <span className="flex h-11 items-center rounded-[8px] border border-[--color-border] px-3 text-[14px] text-[--color-text-muted]">{placeholder}</span>
    </span>
  );
}

function StateRow({ state, provenance, note, children }: { state: string; provenance: ProvenanceType; note: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-[--color-border] py-5 first-of-type:border-t-0 first-of-type:pt-0 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)] sm:items-center sm:gap-5">
      <span className="flex flex-col gap-1.5">
        <span className="font-mono text-[13px] leading-[18px] text-[--color-text-body]">{state}</span>
        <span className={cn('rounded-[10px] border-[1.5px] p-1.5', OUTLINE[provenance])}>{children}</span>
      </span>
      <span className="flex flex-col items-start gap-1.5">
        <ProvenanceBadge provenance={provenance} />
        <span className="text-[14px] leading-5 text-[--color-text-body]">{note}</span>
      </span>
    </div>
  );
}
