'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState, type KeyboardEvent } from 'react';

import { recordDesignerDecision, replyToDeveloperFlag, updateDeveloperFlagStatus } from '@/app/(dashboard)/handoffs/[handoffId]/actions';
import { relativeTime } from '@/components/dashboard/NotificationList';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AlertCircle, ChevronRight, Flag } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';
import type { DeveloperFlagKind, DeveloperFlagStatus } from '@/lib/types';

export type DeveloperFlagItem = {
  id: string;
  kind: DeveloperFlagKind;
  message: string;
  submittedByName: string | null;
  status: DeveloperFlagStatus;
  createdAt: string;
  /** What the flag is about, e.g. "Pay button · Hover"; null for the whole handoff. */
  target: string | null;
  /** The designer's reply ("Reply and resolve"), which the developer sees. */
  reply: string | null;
  /** An open gap the flag is itself about, which the reply can also answer. */
  relatedGap: { id: string; title: string } | null;
};

type DeveloperFlagPanelProps = {
  flags: DeveloperFlagItem[];
};

/**
 * Figma `04 — Handoff / Developer feedback tab`. Flags arrive from an
 * anonymous developer on the public share link, so each card says so
 * ("From a developer") and the text is shown as typed, never as a designer
 * decision (architecture.md: unverified, unauthenticated free text). Open
 * and acknowledged flags come first; resolved ones fold away.
 */
export function DeveloperFlagPanel({ flags }: DeveloperFlagPanelProps) {
  const [showResolved, setShowResolved] = useState(false);
  const active = flags.filter((flag) => flag.status !== 'Resolved');
  const resolved = flags.filter((flag) => flag.status === 'Resolved');

  return (
    <div className="flex max-w-[760px] flex-col gap-3">
      {active.map((flag) => (
        <FlagCard key={flag.id} flag={flag} />
      ))}
      {active.length === 0 && (
        <p className="m-0 rounded-[12px] border border-[--color-border] bg-white px-4 py-6 text-[14px] leading-5 text-[--color-text-secondary]">
          Nothing open. Every flag has been resolved.
        </p>
      )}

      {resolved.length > 0 && (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            aria-expanded={showResolved}
            onClick={() => setShowResolved((value) => !value)}
            className="flex items-center gap-2 self-start text-[14px] leading-5 text-[--color-text-body]"
          >
            <ChevronRight aria-hidden="true" size={14} className={cn('transition-transform', showResolved && 'rotate-90')} />
            {resolved.length} resolved
          </button>
          {showResolved && resolved.map((flag) => <FlagCard key={flag.id} flag={flag} />)}
        </div>
      )}
    </div>
  );
}

const TRANSITION_MESSAGE: Record<DeveloperFlagStatus, string> = {
  Open: 'Reopened',
  Acknowledged: 'Marked as acknowledged',
  Resolved: 'Marked as resolved. The developer will see it.',
};

const STATUS_CHIP: Record<DeveloperFlagStatus, string> = {
  Open: 'bg-[--color-surface] text-[--color-text-body]',
  Acknowledged: 'bg-[--color-primary-light] text-[--color-primary]',
  Resolved: 'bg-[--color-surface] text-[--color-text-secondary]',
};

const REPLY_MAX_LENGTH = 2000;

function FlagCard({ flag }: { flag: DeveloperFlagItem }) {
  const router = useRouter();
  const { toast } = useToast();
  const replyId = useId();
  const cardRef = useRef<HTMLElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReplying, setIsReplying] = useState(false);
  const [reply, setReply] = useState('');
  const [alsoAnswerGap, setAlsoAnswerGap] = useState(Boolean(flag.relatedGap));
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  async function transition(status: DeveloperFlagStatus) {
    setIsPending(true);
    setError(null);
    const result = await updateDeveloperFlagStatus({ developerFlagId: flag.id, status });
    setIsPending(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    toast(TRANSITION_MESSAGE[status]);
    router.refresh();
  }

  // Same steps as phone triage's "Reply and resolve" (PhoneTriage FlagStep).
  async function sendReply() {
    const text = reply.trim();
    if (!text || isPending) return;
    setIsPending(true);
    setError(null);
    const result = await replyToDeveloperFlag({ developerFlagId: flag.id, reply: text });
    if (!result.ok) {
      setIsPending(false);
      setError(result.error.message);
      return;
    }
    if (alsoAnswerGap && flag.relatedGap) {
      const answered = await recordDesignerDecision({
        findingType: 'HandoffIssue',
        findingReference: flag.relatedGap.id,
        action: 'Override',
        newValue: text,
      });
      if (!answered.ok) toast('Reply sent, but the gap wasn’t answered. Answer it from the gap itself.', 'error');
    }
    setIsPending(false);
    setIsReplying(false);
    setReply('');
    toast('Reply sent');
    router.refresh();
  }

  function closeReply() {
    setIsReplying(false);
    setReply('');
    setError(null);
    setConfirmDiscard(false);
    // Button doesn't forward refs, so find Reply in this card to give focus back.
    requestAnimationFrame(() => cardRef.current?.querySelector<HTMLButtonElement>('[data-reply-button]')?.focus());
  }

  function cancelReply() {
    if (reply.trim()) {
      setConfirmDiscard(true);
      return;
    }
    closeReply();
  }

  function onReplyKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void sendReply();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelReply();
    }
  }

  const from = (
    <span className="text-[12px] leading-4 text-[--color-text-secondary]">
      {flag.submittedByName ? `From ${flag.submittedByName}` : 'From a developer · no name given'}
    </span>
  );

  return (
    <article
      ref={cardRef}
      id={`flag-${flag.id}`}
      className={cn('flex scroll-mt-24 flex-col gap-3 rounded-[12px] border border-[--color-border] bg-white px-4 py-4', flag.status === 'Resolved' && 'opacity-75')}
    >
      <div className="flex flex-wrap items-center gap-2 text-[12px] leading-4">
        <span className="inline-flex items-center gap-1 rounded-[4px] bg-[--color-surface] px-2 py-0.5 text-[--color-text-body]">
          <Flag aria-hidden="true" size={12} />
          {flag.kind}
        </span>
        <span className={cn('rounded-[4px] px-2 py-0.5', STATUS_CHIP[flag.status])}>{flag.status}</span>
        {flag.target && <span className="text-[--color-text-secondary]">{flag.target}</span>}
        <time dateTime={flag.createdAt} className="ml-auto text-[--color-text-secondary]">{relativeTime(flag.createdAt)}</time>
      </div>
      <p className="m-0 whitespace-pre-line text-[14px] leading-5 text-[--color-text-primary]">{flag.message}</p>
      {flag.reply && (
        <p className="m-0 whitespace-pre-line rounded-[8px] bg-[--color-surface] px-3 py-2 text-[14px] leading-5 text-[--color-text-body]">
          <span className="font-medium text-[--color-text-primary]">Your reply:</span> {flag.reply}
        </p>
      )}
      {isReplying ? (
        <div className="flex flex-col gap-2 border-t border-[--color-border] pt-3">
          <label htmlFor={replyId} className="text-[14px] font-medium leading-5 text-[--color-text-body]">
            Your reply
          </label>
          <textarea
            id={replyId}
            rows={3}
            autoFocus
            value={reply}
            maxLength={REPLY_MAX_LENGTH}
            disabled={isPending}
            aria-describedby={`${replyId}-help`}
            onChange={(event) => setReply(event.target.value)}
            onKeyDown={onReplyKeyDown}
            className="w-full resize-none rounded-[8px] border border-[--color-border] bg-white px-3 py-2 text-[14px] leading-5 text-[--color-text-body]"
          />
          <p id={`${replyId}-help`} className="m-0 text-[12px] leading-4 text-[--color-text-secondary]">
            The developer sees this under their flag on the share link.
          </p>
          {flag.relatedGap && (
            <label className="flex items-center gap-2 text-[14px] leading-5 text-[--color-text-body]">
              <input
                type="checkbox"
                checked={alsoAnswerGap}
                onChange={(event) => setAlsoAnswerGap(event.target.checked)}
                className="h-4 w-4 accent-[--color-primary]"
              />
              Also answer “{flag.relatedGap.title}” with this
            </label>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {from}
            <span className="flex-1" />
            <Button variant="ghost" disabled={isPending} onClick={cancelReply}>
              Cancel
            </Button>
            <Button disabled={isPending || !reply.trim()} onClick={() => void sendReply()}>
              {isPending ? 'Sending…' : 'Reply and resolve'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {from}
          <span className="flex-1" />
          {flag.status !== 'Resolved' && (
            <Button
              data-reply-button
              variant="secondary"
              disabled={isPending}
              onClick={() => {
                setError(null);
                setIsReplying(true);
              }}
            >
              Reply
            </Button>
          )}
          {flag.status === 'Open' && (
            <Button variant="secondary" disabled={isPending} onClick={() => void transition('Acknowledged')}>
              Acknowledge
            </Button>
          )}
          {flag.status !== 'Resolved' ? (
            <Button variant="secondary" disabled={isPending} onClick={() => void transition('Resolved')}>
              Mark resolved
            </Button>
          ) : (
            <Button variant="ghost" disabled={isPending} onClick={() => void transition('Open')}>
              Reopen
            </Button>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="m-0 flex items-center gap-2 text-[14px] text-[--color-error]">
          <AlertCircle aria-hidden="true" size={14} />
          {error}
        </p>
      )}
      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={closeReply}
        title="Discard your reply?"
        description="What you've written won't be sent."
        confirmLabel="Discard"
        cancelLabel="Keep writing"
        variant="danger"
      />
    </article>
  );
}
