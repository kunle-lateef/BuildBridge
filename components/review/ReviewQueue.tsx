'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { ProvenanceType } from '@/lib/types';

/** Which findings the panel lists: everything, only gaps, or one provenance tier of values. */
export type QueueFilter = 'all' | 'gaps' | ProvenanceType;
export type QueueView = 'toReview' | 'reviewed';

/** One finding in the order the Findings panel lists it. */
export type QueueItem = {
  /** `${findingType}:${id}`, the same key as the row's data-finding-key. */
  key: string;
  kind: 'gap' | 'value';
  /** The component a value belongs to (its card must be open to show the row). */
  componentId: string | null;
  label: string;
};

type ReviewQueueValue = {
  view: QueueView;
  setView: (view: QueueView | ((current: QueueView) => QueueView)) => void;
  filter: QueueFilter;
  setFilter: (filter: QueueFilter) => void;
  /** What the panel is listing right now, for the navigator. */
  items: QueueItem[];
  setItems: (items: QueueItem[]) => void;
};

const ReviewQueueContext = createContext<ReviewQueueValue | null>(null);

/**
 * Shared between the Findings panel (which owns the list, the To review /
 * Reviewed switch and the filter chips) and the navigator over the canvas
 * (which shows where you are in that list and moves through it).
 */
export function ReviewQueueProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<QueueView>('toReview');
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [items, setItems] = useState<QueueItem[]>([]);
  const value = useMemo(
    () => ({ view, setView, filter, setFilter, items, setItems }),
    [view, filter, items],
  );
  return <ReviewQueueContext.Provider value={value}>{children}</ReviewQueueContext.Provider>;
}

export function useReviewQueue() {
  return useContext(ReviewQueueContext);
}

/**
 * Brings a finding into view in the Findings panel and focuses it: a gap's
 * row, or a value's row inside its component card (opened first if needed,
 * then the row selected so its Confirm / Modify / Reject show).
 */
export function revealFinding(item: QueueItem) {
  const findRow = () =>
    document.querySelector<HTMLElement>(
      `[data-findings-panel] [data-finding-key="${CSS.escape(item.key)}"]`,
    );

  const focusRow = (row: HTMLElement) => {
    const button = row.querySelector<HTMLButtonElement>('[data-review-nav]');
    if (item.kind === 'value' && button?.getAttribute('aria-expanded') === 'false') button.click();
    (button ?? row).focus({ preventScroll: true });
    row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const row = findRow();
  if (row) {
    focusRow(row);
    return;
  }
  if (!item.componentId) return;
  const header = document.querySelector<HTMLButtonElement>(
    `[data-findings-panel] #component-${CSS.escape(item.componentId)} [data-review-nav="component"]`,
  );
  if (header?.getAttribute('aria-expanded') === 'false') header.click();
  // The card renders its rows on the next commit.
  window.setTimeout(() => {
    const opened = findRow();
    if (opened) focusRow(opened);
  }, 50);
}

type ReasonHold = { hold: (key: string) => void; release: (key: string) => void };

/**
 * Keeps a just-rejected finding where it is while its "What was wrong?" prompt
 * shows. Rejecting refreshes the page, which would otherwise move the finding
 * to Reviewed and take the prompt with it. Provided by the Findings panel.
 */
export const ReasonHoldContext = createContext<ReasonHold | null>(null);

export function useReasonHold() {
  return useContext(ReasonHoldContext);
}
