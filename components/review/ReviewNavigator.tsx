'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { revealFinding, useReviewQueue } from '@/components/review/ReviewQueue';
import { cn } from '@/lib/cn';

type ReviewNavigatorProps = {
  handoffId: string;
  className?: string;
};

/**
 * The bar over the canvas (Figma `04 — Handoff` → Review navigator): where
 * you are in the Findings panel's current list ("3 of 9"), which finding that
 * is, previous / next, and the keys. "One at a time" opens guided review,
 * which used to be the header's "Review next" button.
 *
 * It follows the panel: whatever row has focus there is "where you are", so
 * J/K, clicks and these arrows all move the same place.
 */
export function ReviewNavigator({ handoffId, className }: ReviewNavigatorProps) {
  const queue = useReviewQueue();
  const [currentKey, setCurrentKey] = useState<string | null>(null);

  useEffect(() => {
    function onFocus(event: FocusEvent) {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-findings-panel]')) return;
      const key = target.closest<HTMLElement>('[data-finding-key]')?.dataset.findingKey;
      if (key) setCurrentKey(key);
    }
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);

  if (!queue || queue.items.length === 0) return null;

  const { items, view } = queue;
  const index = currentKey ? items.findIndex((item) => item.key === currentKey) : -1;
  const current = index === -1 ? null : items[index];

  function go(step: 1 | -1) {
    const nextIndex = index === -1 ? (step === 1 ? 0 : items.length - 1) : Math.min(items.length - 1, Math.max(0, index + step));
    const next = items[nextIndex];
    if (next) revealFinding(next);
  }

  const arrow =
    'grid h-7 w-7 place-items-center rounded-[6px] text-[16px] leading-none text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-40';

  return (
    <div
      role="navigation"
      aria-label="Review navigator"
      className={cn(
        'flex max-w-[calc(100%-32px)] items-center gap-3 rounded-[12px] bg-[--color-text-primary] py-1.5 pl-3.5 pr-1.5 text-[13px] leading-5 text-white shadow-[0_12px_30px_-10px_rgba(14,19,32,0.5)]',
        className,
      )}
    >
      <span className="shrink-0 font-semibold tabular-nums" aria-live="polite">
        {current ? `${index + 1} of ${items.length}` : `${items.length} ${view === 'toReview' ? 'to review' : 'reviewed'}`}
      </span>
      {current && <span className="min-w-0 max-w-[260px] truncate text-white/[0.72]">{current.label}</span>}
      <span className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Previous finding"
          className={arrow}
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === items.length - 1}
          aria-label="Next finding"
          className={arrow}
        >
          ›
        </button>
      </span>
      <span aria-hidden="true" className="hidden shrink-0 items-center gap-2 text-[12px] text-white/60 2xl:flex">
        <NavKey>J</NavKey>
        <NavKey>K</NavKey>
        move
        <NavKey>C</NavKey>
        confirm
        <NavKey>R</NavKey>
        reject
      </span>
      {view === 'toReview' && (
        <Link
          href={`/handoffs/${handoffId}?guided=1`}
          className="shrink-0 rounded-[8px] px-2.5 py-1 font-medium text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          One at a time
        </Link>
      )}
    </div>
  );
}

function NavKey({ children }: { children: string }) {
  return (
    <kbd className="inline-grid h-5 min-w-5 place-items-center rounded-[4px] border border-white/20 px-1 font-sans text-[11px] font-medium leading-4 text-white/85">
      {children}
    </kbd>
  );
}
