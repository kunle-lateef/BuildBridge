'use client';

import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  createShareLink,
  revokeShareLink,
} from '@/app/(dashboard)/handoffs/[handoffId]/actions';
import { Button, buttonVariants } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AlertCircle, Check, Copy } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';

type ShareLinkItem = {
  id: string;
  status: 'Active' | 'Revoked';
  createdAt: string;
  expiresAt: string | null;
  revokedAt?: string | null;
};

type ShareLinkPanelProps = {
  handoffId: string;
  shareLinks: ShareLinkItem[];
  /** Findings not reviewed yet. Sharing still works, but the confirm says so first. */
  unreviewedCount?: number;
  /** Shows a Done button that calls this (the dialog has no ✕, like every other dialog). */
  onDone?: () => void;
};

const formatDate = (iso: string) => format(new Date(iso), 'MMM d, yyyy');

function linkDetail(link: ShareLinkItem): string {
  const parts = [`Created ${formatDate(link.createdAt)}`];
  if (link.status === 'Revoked' && link.revokedAt) parts.push(`revoked ${formatDate(link.revokedAt)}`);
  if (link.status === 'Active' && link.expiresAt) parts.push(`expires ${formatDate(link.expiresAt)}`);
  return parts.join(' · ');
}

/**
 * Figma `04 — Handoff` → "Share dialog, links listed" / "link just
 * created". Only a hash of each token is stored (security.md), so a link
 * can be copied once, right after it's created, and never again; the help
 * line says so rather than offering a copy action that can't exist.
 */
export function ShareLinkPanel({ handoffId, shareLinks, unreviewedCount = 0, onDone }: ShareLinkPanelProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isCreateConfirmOpen, setIsCreateConfirmOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ id: string; url: string } | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // Active first (newest first within each group, as the query orders them).
  const sortedLinks = [...shareLinks].sort((a, b) => Number(a.status === 'Revoked') - Number(b.status === 'Revoked'));

  async function confirmCreate() {
    setIsCreating(true);
    setError(null);

    const result = await createShareLink({ handoffId });

    setIsCreating(false);
    setIsCreateConfirmOpen(false);

    if (!result.ok) {
      setError(result.error.message);
      return;
    }

    setCreated({ id: result.data.shareLinkId, url: `${window.location.origin}/share/${result.data.rawToken}` });
    setCopyState('idle');
    router.refresh();
  }

  async function confirmRevoke() {
    if (!revokeTarget) return;
    setIsRevoking(true);
    setError(null);
    const result = await revokeShareLink(revokeTarget);
    setIsRevoking(false);
    setRevokeTarget(null);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    // A revoked link must not stay copyable.
    if (created?.id === result.data.shareLinkId) setCreated(null);
    toast('Share link revoked');
    router.refresh();
  }

  async function copyLink() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.url);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 -mt-2 text-[14px] leading-5 text-[--color-text-secondary]">
        Anyone with a link can view this handoff, read-only, without an account.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="cta" disabled={isCreating} onClick={() => setIsCreateConfirmOpen(true)}>
          {isCreating ? 'Creating…' : 'Create link'}
        </Button>
        <a href={`/api/handoffs/${handoffId}/export`} className={buttonVariants({ variant: 'ghost' })}>
          Download as Markdown
        </a>
      </div>

      {error && (
        <p role="alert" className="m-0 flex items-center gap-2 text-[14px] leading-5 text-[--color-error]">
          <AlertCircle aria-hidden="true" size={16} />
          {error}
        </p>
      )}

      {created && (
        <div className="flex flex-col gap-2 rounded-[10px] border border-[--color-primary] bg-[--color-primary-light] p-3">
          <p className="m-0 text-[14px] leading-5 text-[--color-primary-dark]">
            <span className="font-semibold">Copy this link now.</span> It&apos;s only shown once.
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={created.url}
              aria-label="Share link"
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 flex-1 rounded-[6px] border border-[--color-border] bg-white px-2.5 py-2 font-mono text-[13px] text-[--color-text-body]"
            />
            <Button type="button" variant="secondary" onClick={() => void copyLink()}>
              {copyState === 'copied' ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
              {copyState === 'copied' ? 'Copied' : 'Copy link'}
            </Button>
          </div>
          {copyState === 'failed' && (
            <p role="alert" className="m-0 text-[12px] leading-4 text-[--color-error]">
              Couldn&apos;t copy. Select the link and copy it yourself.
            </p>
          )}
        </div>
      )}

      {sortedLinks.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="m-0 text-[14px] font-medium leading-5 text-[--color-text-body]">Links</h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {sortedLinks.map((link) => {
              const isActive = link.status === 'Active';
              return (
                <li key={link.id} className="flex items-center gap-3 rounded-[8px] border border-[--color-border] px-3 py-2">
                  <span
                    aria-hidden="true"
                    className={cn('h-2 w-2 shrink-0 rounded-full', isActive ? 'bg-[--color-success]' : 'bg-[--color-text-dismissed]')}
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className={cn('flex items-center gap-1.5 text-[14px] leading-5', isActive ? 'text-[--color-text-body]' : 'text-[--color-text-secondary]')}>
                      {link.status}
                      {created?.id === link.id && (
                        <span className="rounded-[4px] bg-[--color-primary-light] px-1.5 py-0.5 text-[12px] font-medium leading-4 text-[--color-primary]">New</span>
                      )}
                    </span>
                    <span className="text-[12px] leading-4 text-[--color-text-secondary]">{linkDetail(link)}</span>
                  </span>
                  {isActive && (
                    <Button type="button" variant="secondary" size="sm" onClick={() => setRevokeTarget(link.id)}>
                      Revoke
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          {!created && (
            <p className="m-0 text-[12px] leading-4 text-[--color-text-secondary]">
              A link can only be copied when it&apos;s created. Lost one? Create a new link and revoke the old one.
            </p>
          )}
        </div>
      )}

      {onDone && (
        <div className="flex justify-end border-t border-[--color-border] pt-4">
          <Button type="button" variant="secondary" onClick={onDone}>
            Done
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={isCreateConfirmOpen}
        onClose={() => setIsCreateConfirmOpen(false)}
        onConfirm={() => void confirmCreate()}
        {...(unreviewedCount > 0
          ? {
              title: 'Share before you finish reviewing?',
              description: `${unreviewedCount} ${unreviewedCount === 1 ? 'finding isn’t' : 'findings aren’t'} decided yet. Your developer will see ${unreviewedCount === 1 ? 'it' : 'them'} marked “Not decided yet” until you decide ${unreviewedCount === 1 ? 'it' : 'them'}.`,
              confirmLabel: 'Share anyway',
              cancelLabel: 'Keep reviewing',
            }
          : {
              title: 'Share this handoff?',
              description:
                'Anyone with the link can see this handoff’s specs, components and states without an account. You can revoke it any time.',
              confirmLabel: 'Share',
            })}
        isConfirming={isCreating}
      />

      <ConfirmDialog
        open={revokeTarget !== null}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => void confirmRevoke()}
        title="Revoke this share link?"
        description="Anyone with this link will immediately lose access. This can't be undone. You can create a new link afterwards."
        confirmLabel="Revoke"
        variant="danger"
        isConfirming={isRevoking}
      />
    </div>
  );
}
