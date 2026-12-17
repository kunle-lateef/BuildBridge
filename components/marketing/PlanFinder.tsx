'use client';

import Link from 'next/link';
import { useId, useState } from 'react';

import { buttonVariants } from '@/components/ui/Button';
import { Check } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

type PlanFinderProps = {
  freeHandoffs: number;
  freeAnalyses: number;
  /** null while there's no public contact address: the Team result then shows no button. */
  teamContactHref: string | null;
};

const MAX_HANDOFFS = 10;
const MAX_ANALYSES = 12;

/**
 * "Which plan covers you?" — redesign `02 — Pricing` (P3). Two sliders, read
 * against the Free limits passed in from lib/plan-limits; nothing is sent
 * anywhere, it only reads the answers.
 */
export function PlanFinder({ freeHandoffs, freeAnalyses, teamContactHref }: PlanFinderProps) {
  const [handoffs, setHandoffs] = useState(2);
  const [analyses, setAnalyses] = useState(4);
  const fitsFree = handoffs <= freeHandoffs && analyses <= freeAnalyses;

  return (
    <section aria-labelledby="plan-finder" className="flex flex-col gap-6 rounded-[20px] bg-[--color-background] p-6 sm:p-8">
      <h2 id="plan-finder" className="m-0 text-[18px] font-semibold leading-7 text-[--color-text-primary]">
        Which plan covers you?
      </h2>
      <PlanSlider label="Handoffs in flight at once" unit="handoffs" value={handoffs} max={MAX_HANDOFFS} freeLimit={freeHandoffs} onChange={setHandoffs} />
      <PlanSlider label="Analyses you run a month" unit="analyses" value={analyses} max={MAX_ANALYSES} freeLimit={freeAnalyses} onChange={setAnalyses} />

      <div
        aria-live="polite"
        className="flex flex-col gap-4 rounded-[12px] border-[1.5px] border-[--color-primary] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        {fitsFree ? (
          <>
            <span className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 text-[16px] font-semibold leading-6 text-[--color-text-primary]">
                <Check aria-hidden="true" size={16} className="text-[--color-primary]" />
                Free covers you
              </span>
              <span className="text-[14px] leading-5 text-[--color-text-secondary]">$0 · re-runs on unchanged screens don’t count</span>
            </span>
            <Link href="/sign-up" className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'shrink-0')}>
              Start a handoff
            </Link>
          </>
        ) : (
          <>
            <span className="flex flex-col gap-1">
              <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">
                {teamContactHref ? 'Team is the fit' : 'You’re past Free’s limits'}
              </span>
              <span className="text-[14px] leading-5 text-[--color-text-secondary]">
                {teamContactHref
                  ? 'More handoffs at once, and analyses set with you.'
                  : 'Team isn’t open for sign-up yet. Start on Free; your handoffs move across as they are.'}
              </span>
            </span>
            {teamContactHref ? (
              <Link href={teamContactHref} className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'shrink-0')}>
                Talk to us
              </Link>
            ) : (
              <Link href="/sign-up" className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'shrink-0')}>
                Start a handoff
              </Link>
            )}
          </>
        )}
      </div>

      <p className="m-0 text-[12px] leading-[18px] tracking-[0.2px] text-[--color-text-secondary]">
        Above {freeHandoffs} at once or {freeAnalyses} a month, {teamContactHref ? 'Team is the fit' : 'you’re past Free’s limits'}. Nothing is sent anywhere; this just reads your answers.
      </p>
    </section>
  );
}

function PlanSlider({
  label,
  unit,
  value,
  max,
  freeLimit,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  max: number;
  freeLimit: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const percent = ((value - 1) / (max - 1)) * 100;
  const freePercent = ((freeLimit - 1) / (max - 1)) * 100;
  const shown = value >= max ? `${max}+` : String(value);

  return (
    <div className="flex flex-col gap-2.5">
      <span className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[14px] leading-5 text-[--color-text-body]">
          {label}
        </label>
        <span className="flex items-baseline gap-1">
          <span className="text-[20px] font-semibold leading-7 text-[--color-text-primary]">{shown}</span>
          <span className="text-[12px] leading-4 text-[--color-text-secondary]">{unit}</span>
        </span>
      </span>
      <span className="relative flex h-6 items-center">
        <span aria-hidden="true" className="absolute inset-x-0 h-1 rounded-full bg-[--color-border]" />
        <span aria-hidden="true" className="absolute left-0 h-1 rounded-full bg-[--color-primary]" style={{ width: `${percent}%` }} />
        <span aria-hidden="true" className="absolute h-3 w-0.5 -translate-x-1/2 bg-[--color-text-muted]" style={{ left: `${freePercent}%` }} />
        <input
          id={id}
          type="range"
          min={1}
          max={max}
          step={1}
          value={value}
          aria-valuetext={`${shown} ${unit}`}
          onChange={(event) => onChange(Number(event.target.value))}
          className="relative h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[--color-primary] [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[--color-primary] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_1px_3px_rgba(15,23,42,0.2)] focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-[--color-primary] focus-visible:[&::-webkit-slider-thumb]:ring-offset-2"
        />
      </span>
      <span aria-hidden="true" className="relative flex justify-between text-[12px] leading-4 text-[--color-text-secondary]">
        <span>1</span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${freePercent}%` }}>
          Free covers up to {freeLimit}
        </span>
        <span>{max}+</span>
      </span>
    </div>
  );
}
