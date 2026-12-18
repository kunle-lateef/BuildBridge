import Link from 'next/link';
import type { ReactNode } from 'react';

import { TopBarCrumb } from '@/components/dashboard/TopBarCrumb';
import { ReadinessBreakdown, type BreakdownData } from '@/components/review/ReadinessBreakdown';
import { HandoffStatusBadge } from '@/components/ui/HandoffStatusBadge';
import { ArrowLeft } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import type { HandoffStatus } from '@/lib/types';

type ReviewHeaderProps = {
  name: string;
  status: HandoffStatus;
  /** Null until the first analysis finishes. */
  readinessScore: number | null;
  criticalOpenCount: number;
  reviewedCount: number;
  findingCount: number;
  /** Share, Ask BuildBridge and the ⋯ menu, in Figma's order. */
  actions: ReactNode;
  /** Replaces the readiness line, e.g. while analysis runs or before it starts. */
  statusLine?: ReactNode;
  /** The working behind the score; when given, the readiness line opens it. */
  breakdown?: BreakdownData;
  /** The example handoff: "Example" badge and its explanation banner (Figma first run). */
  isExample?: boolean;
  /** Shown in the example banner, e.g. "Delete example". */
  exampleAction?: ReactNode;
  /**
   * Phones and tablets (below `lg`, Figma "Review — Readiness breakdown ·
   * Mobile 390"): given, the header becomes a handoff top bar (this ⋯ menu,
   * the name, back) and a status card ending in `phoneActions`.
   */
  phoneMenu?: ReactNode;
  phoneActions?: ReactNode;
};

/**
 * The Review page's header band (Figma `04 — Handoff` → "Review — Desktop
 * 1440"): breadcrumb, title and status, the state line that leads with
 * whether the handoff can be shared, and the actions.
 *
 * "Not ready" follows readiness formula v1: an open critical gap blocks
 * sharing (share-link-actions.ts refuses), whatever the score.
 */
export function ReviewHeader({
  name,
  status,
  readinessScore,
  criticalOpenCount,
  reviewedCount,
  findingCount,
  actions,
  statusLine,
  breakdown,
  isExample = false,
  exampleAction,
  phoneMenu,
  phoneActions,
}: ReviewHeaderProps) {
  // Ready needs no open critical gap AND every finding reviewed: AI output
  // nobody has looked at never reads as ready (lib/readiness.ts).
  const toReviewLeft = Math.max(0, findingCount - reviewedCount);
  const isReady = readinessScore !== null && criticalOpenCount === 0 && toReviewLeft === 0;
  const findingsLeftLabel = `${toReviewLeft} ${toReviewLeft === 1 ? 'finding' : 'findings'} to review`;
  const hasPhoneLayout = phoneMenu !== undefined;

  const readinessLine = readinessScore !== null && (
    <span className="flex items-center gap-3 text-[12px] leading-4 text-[--color-text-secondary]">
      <span
        className="relative block h-1 w-[72px] rounded-full bg-[--color-surface]"
        role="meter"
        aria-label="Readiness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={readinessScore}
      >
        <span
          className={cn('block h-full rounded-full', isReady ? 'bg-[--color-success]' : 'bg-[--color-warning]')}
          style={{ width: `${readinessScore}%` }}
        />
        {criticalOpenCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-full bg-[--color-error]"
            style={{ left: `${readinessScore}%` }}
          />
        )}
      </span>
      <span>
        <span className={breakdown ? 'underline decoration-dotted underline-offset-2' : undefined}>
          {readinessScore}% readiness
        </span>{' '}
        · {reviewedCount} of {findingCount} reviewed
      </span>
    </span>
  );

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="truncate text-[12px] leading-4 text-[--color-text-secondary]">
      <Link href="/handoffs" className="text-[--color-primary] hover:underline">
        Handoffs
      </Link>
      <span aria-hidden="true"> / </span>
      <span>{name}</span>
    </nav>
  );

  return (
    <header className="flex flex-col gap-2">
      {hasPhoneLayout && (
        <>
          {/* Replaces the app's phone top bar (globals.css, [data-phone-topbar]). */}
          <div
            data-phone-topbar
            className="sticky top-0 z-20 -mx-4 -mt-6 flex items-center gap-1 border-b border-[--color-border] bg-white px-1 py-2 lg:hidden"
          >
            {/* Back on the left, ⋯ on the right, as in Figma "Phone triage — 0". */}
            <Link
              href="/handoffs"
              aria-label="Back to handoffs"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[--radius-md] text-[--color-text-primary] hover:bg-[--color-surface]"
            >
              <ArrowLeft aria-hidden="true" size={20} />
            </Link>
            <span className="min-w-0 flex-1 truncate text-[16px] font-medium leading-6 text-[--color-text-primary]">{name}</span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center">{phoneMenu}</span>
          </div>

          <h1 className="sr-only lg:hidden">{name}</h1>
          <div className="mt-2 flex flex-col gap-2 rounded-[12px] border border-[--color-border] bg-white px-4 py-3 lg:hidden">
            {statusLine ?? (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-[20px] font-semibold leading-7 text-[--color-text-primary]">
                    {readinessScore === null ? 'Not analyzed yet' : isReady ? 'Ready to share' : 'Not ready'}
                  </span>
                  {readinessScore !== null && (
                    <span aria-hidden="true" className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-[--color-surface]">
                      <span
                        className={cn('block h-full rounded-full', isReady ? 'bg-[--color-success]' : 'bg-[--color-warning]')}
                        style={{ width: `${readinessScore}%` }}
                      />
                    </span>
                  )}
                  <span className="flex-1" />
                  <HandoffStatusBadge status={status} isExample={isExample} />
                </div>
                {readinessScore !== null && criticalOpenCount > 0 && (
                  <span className="text-[14px] font-medium leading-5 text-[--color-error]">
                    {criticalOpenCount} critical {criticalOpenCount === 1 ? 'gap blocks' : 'gaps block'} sharing
                  </span>
                )}
                {readinessScore !== null && toReviewLeft > 0 && (
                  <span className="text-[14px] leading-5 text-[--color-text-secondary]">{findingsLeftLabel}</span>
                )}
                {readinessScore !== null &&
                  (() => {
                    const line = (
                      <span className="text-[14px] leading-5 text-[--color-text-secondary]">
                        <span className={breakdown ? 'underline decoration-dotted underline-offset-2' : undefined}>
                          {readinessScore}% readiness
                        </span>{' '}
                        · {reviewedCount} of {findingCount} reviewed
                      </span>
                    );
                    return breakdown ? <ReadinessBreakdown data={breakdown}>{line}</ReadinessBreakdown> : line;
                  })()}
              </>
            )}
            {phoneActions && <div className="flex items-start gap-2 pt-1 [&>*:first-child]:flex-1">{phoneActions}</div>}
          </div>
        </>
      )}

      {/* Tablets show the breadcrumb on the page; from lg it sits in the app top bar. */}
      {!hasPhoneLayout && <div className="hidden sm:block lg:hidden">{breadcrumb}</div>}
      <TopBarCrumb>{breadcrumb}</TopBarCrumb>

      {/* Title and actions share the first row; everything else spans below,
          so on phones the ⋯ sits beside the title (Figma "Draft — Ready to analyze · Mobile 390"). */}
      <div
        className={cn(
          'grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2',
          hasPhoneLayout && 'hidden lg:grid',
        )}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="m-0 text-[26px] font-semibold leading-[34px] tracking-[-0.5px] text-[--color-text-primary] sm:text-[28px] sm:leading-9 sm:tracking-normal">
            {name}
          </h1>
          <HandoffStatusBadge status={status} isExample={isExample} />
        </div>

        <div className="col-start-2 row-start-1 flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div>

        <div className="col-span-2 flex min-w-0 flex-col gap-2 empty:hidden">
          {statusLine}
          {!statusLine && readinessScore !== null && (
            <div className="flex flex-col gap-1.5">
              <p className="m-0 flex flex-wrap gap-x-2 text-[14px] leading-5">
                {isReady ? (
                  <span className="font-semibold text-[--color-text-primary]">Ready to share</span>
                ) : (
                  <>
                    <span className="font-semibold text-[--color-text-primary]">Not ready</span>
                    {criticalOpenCount > 0 && (
                      <span className="text-[--color-error]">
                        {criticalOpenCount} critical {criticalOpenCount === 1 ? 'gap blocks' : 'gaps block'} sharing
                      </span>
                    )}
                    {toReviewLeft > 0 && (
                      <span className="text-[--color-text-secondary]">
                        {criticalOpenCount > 0 && '· '}
                        {findingsLeftLabel}
                      </span>
                    )}
                  </>
                )}
              </p>
              {breakdown ? <ReadinessBreakdown data={breakdown}>{readinessLine}</ReadinessBreakdown> : readinessLine}
            </div>
          )}
        </div>
      </div>

      {isExample && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-[--color-primary-light] px-4 py-3">
          <p className="m-0 text-[14px] leading-5 text-[--color-text-body]">
            This is an example handoff. Try anything here: it doesn’t use an analysis or a handoff slot, and only you can see it.
          </p>
          {exampleAction}
        </div>
      )}
    </header>
  );
}

export type ReviewTab = 'review' | 'screens' | 'responsive' | 'feedback' | 'history' | 'notes';

/** The Review page's tabs. Each is a link, so the tab lives in the URL. */
export function ReviewTabs({
  handoffId,
  current,
  tabs,
}: {
  handoffId: string;
  current: ReviewTab;
  tabs: { key: ReviewTab; label: string; count?: number }[];
}) {
  return (
    <nav aria-label="Handoff sections" className="-mb-px flex gap-6 overflow-x-auto border-b border-[--color-border]">
      {tabs.map((tab) => {
        const isActive = tab.key === current;
        return (
          <Link
            key={tab.key}
            href={tab.key === 'review' ? `/handoffs/${handoffId}` : `/handoffs/${handoffId}?tab=${tab.key}`}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex shrink-0 items-baseline gap-1.5 whitespace-nowrap pb-3 text-[14px] leading-5',
              isActive
                ? 'border-b-2 border-[--color-primary] font-medium text-[--color-text-primary]'
                : 'text-[--color-text-secondary] hover:text-[--color-text-primary]',
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-[12px] font-normal leading-4 text-[--color-text-secondary]">{tab.count}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
