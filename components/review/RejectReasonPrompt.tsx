'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { recordRejectReason } from '@/app/(dashboard)/handoffs/[handoffId]/actions';
import { Key } from '@/components/review/ReviewShortcuts';
import { AlertCircle } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';
import { REJECT_REASON_LABEL, reasonsFor, type RejectReason } from '@/lib/rejectReasons';
import type { FindingType } from '@/lib/types';

type RejectReasonPromptProps = {
  findingType: FindingType;
  /** The Reject that was just recorded. */
  decisionId: string;
  /** Called once a reason is saved or skipped. */
  onDone: () => void;
  /**
   * inline: a card in place of the row's buttons (Findings panel, guided
   * review). sheet: pinned to the bottom of a phone screen with full-width
   * 48px reasons, no key hints (Figma "Phone triage — Proposal · Not a gap
   * asks why").
   */
  variant?: 'inline' | 'sheet';
  className?: string;
};

/**
 * "What was wrong?" — the one optional tap after Reject (a value) or Not a gap
 * (a gap). The Reject is already recorded; a reason only labels it, so Skip is
 * always there and nothing here changes what the decision does.
 *
 * Keys while it shows: 1 / 2 / 3 pick a reason, Esc skips. Ignored while
 * typing or with a modifier held, like the other Review shortcuts. The first
 * reason takes focus, since the button that was pressed is gone.
 */
export function RejectReasonPrompt({
  findingType,
  decisionId,
  onDone,
  variant = 'inline',
  className,
}: RejectReasonPromptProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reasons = reasonsFor(findingType);
  const isDone = useRef(false);
  const firstReason = useRef<HTMLButtonElement>(null);
  const isSheet = variant === 'sheet';

  useEffect(() => {
    firstReason.current?.focus({ preventScroll: true });
  }, []);

  const finish = useCallback(() => {
    if (isDone.current) return;
    isDone.current = true;
    onDone();
  }, [onDone]);

  const choose = useCallback(
    async (reason: RejectReason) => {
      if (isSaving || isDone.current) return;
      setIsSaving(true);
      setError(null);
      const result = await recordRejectReason({ decisionId, reason });
      setIsSaving(false);
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      toast('Reason saved');
      finish();
    },
    [decisionId, finish, isSaving, toast],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      )
        return;
      if (event.key === 'Escape') {
        event.preventDefault();
        finish();
        return;
      }
      const reason = reasons[Number(event.key) - 1];
      if (reason) {
        event.preventDefault();
        void choose(reason);
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [choose, finish, reasons]);

  const question = `${findingType === 'HandoffIssue' ? 'Marked as not a gap.' : 'Rejected.'} What was wrong?`;
  const errorLine = error && (
    <p
      role="alert"
      className="m-0 flex items-center gap-1.5 text-[14px] leading-5 text-[--color-error]"
    >
      <AlertCircle aria-hidden="true" size={14} />
      {error}
    </p>
  );

  if (isSheet) {
    return (
      <div
        role="group"
        aria-label="Why did you reject this? Optional"
        className={cn(
          'fixed inset-x-0 bottom-0 z-20 flex flex-col gap-2 rounded-t-[16px] border-t border-[--color-border] bg-white p-4 shadow-[0_-8px_24px_-8px_rgba(14,19,32,0.18)]',
          className,
        )}
      >
        <p className="m-0 flex flex-col pb-1">
          <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">
            {question}
          </span>
          <span className="text-[14px] leading-5 text-[--color-text-secondary]">Optional</span>
        </p>
        {reasons.map((reason, index) => (
          <button
            key={reason}
            ref={index === 0 ? firstReason : undefined}
            type="button"
            disabled={isSaving}
            onClick={() => void choose(reason)}
            className="flex h-12 w-full items-center rounded-[8px] border border-[--color-border] bg-white px-4 text-left text-[16px] font-medium leading-6 text-[--color-text-body] focus-visible:ring-2 focus-visible:ring-[--color-primary] active:bg-[--color-surface] disabled:opacity-60"
          >
            {REJECT_REASON_LABEL[reason]}
          </button>
        ))}
        <button
          type="button"
          disabled={isSaving}
          onClick={finish}
          className="h-11 w-full text-[16px] font-medium leading-6 text-[--color-text-secondary] focus-visible:ring-2 focus-visible:ring-[--color-primary] disabled:opacity-60"
        >
          Skip
        </button>
        {errorLine}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Why did you reject this? Optional"
      className={cn(
        'flex flex-col gap-2 rounded-[8px] border border-[--color-border] bg-white p-3',
        className,
      )}
    >
      <p className="m-0 text-[14px] leading-5 text-[--color-text-primary]">
        {question}{' '}
        <span className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
          Optional
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        {reasons.map((reason, index) => (
          <button
            key={reason}
            ref={index === 0 ? firstReason : undefined}
            type="button"
            disabled={isSaving}
            onClick={() => void choose(reason)}
            className="inline-flex h-[30px] items-center gap-2 rounded-[8px] border border-[--color-border] bg-white pl-1.5 pr-3 text-[14px] font-medium leading-5 text-[--color-text-body] hover:bg-[--color-surface] focus-visible:ring-2 focus-visible:ring-[--color-primary] disabled:opacity-60"
          >
            <Key>{index + 1}</Key>
            {REJECT_REASON_LABEL[reason]}
          </button>
        ))}
        <button
          type="button"
          disabled={isSaving}
          onClick={finish}
          className="inline-flex h-[30px] items-center px-2 text-[14px] font-medium leading-5 text-[--color-text-secondary] hover:text-[--color-text-primary] hover:underline focus-visible:ring-2 focus-visible:ring-[--color-primary] disabled:opacity-60"
        >
          Skip
        </button>
      </div>
      {errorLine}
    </div>
  );
}
