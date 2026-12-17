'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { onOpenInPanel, onReviewFinding, type AskAbout } from '@/components/review/assistantEvents';
import { AssistantPanel } from '@/components/review/AssistantPanel';
import {
  ComponentReviewCard,
  GROUP_ORDER,
  type SpecificationItem,
} from '@/components/review/ComponentReviewCard';
import type { ComponentStateItem } from '@/components/review/ComponentStateList';
import { useFindingsVisibility } from '@/components/review/FindingsVisibility';
import { GapCard, isOpenGap, type PanelGap } from '@/components/review/GapCard';
import {
  ReanalysisChangesPanel,
  ReanalysisNotice,
  type ReanalysisSummary,
} from '@/components/review/ReanalysisChanges';
import {
  ReasonHoldContext,
  useReviewQueue,
  type QueueFilter,
  type QueueItem,
  type QueueView,
} from '@/components/review/ReviewQueue';
import { ShortcutHints } from '@/components/review/ReviewShortcuts';
import { CheckCircle2 } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import type { ProvenanceType, ReviewStatus } from '@/lib/types';

export type { PanelGap };

export type PanelComponent = {
  handoffId: string;
  id: string;
  name: string;
  type: string;
  description: string | null;
  provenance: ProvenanceType;
  reviewStatus: ReviewStatus;
  isImplemented: boolean;
  specifications: SpecificationItem[];
  states: ComponentStateItem[];
  pinNumber: number | null;
};

type FindingsPanelProps = {
  handoffId: string;
  handoffName: string;
  gaps: PanelGap[];
  components: PanelComponent[];
  toReviewCount: number;
  reviewedCount: number;
  /** Shown above the lists, e.g. the analysis controls before the first run. */
  notice?: ReactNode;
  /** What the latest re-analysis changed, while something there still needs you. */
  reanalysis?: ReanalysisSummary | null;
};

type ValueRow = {
  key: string;
  label: string;
  provenance: ProvenanceType;
  reviewStatus: ReviewStatus;
};

const byGroup = <T extends { provenance: ProvenanceType }>(rows: T[]) =>
  GROUP_ORDER.flatMap((group) => rows.filter((row) => row.provenance === group));

/** A component's findings in the order its card lists them: itself, then specs, then states, each by provenance. */
const valueRows = (component: PanelComponent): ValueRow[] => [
  {
    key: `Component:${component.id}`,
    label: component.name,
    provenance: component.provenance,
    reviewStatus: component.reviewStatus,
  },
  ...byGroup(component.specifications).map((spec) => ({
    key: `Specification:${spec.id}`,
    label: `${component.name} · ${spec.property}`,
    provenance: spec.provenance,
    reviewStatus: spec.reviewStatus,
  })),
  ...byGroup(component.states).map((state) => ({
    key: `ComponentState:${state.id}`,
    label: `${component.name} · ${state.name}`,
    provenance: state.provenance,
    reviewStatus: state.reviewStatus,
  })),
];

const FILTERS: { value: QueueFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'gaps', label: 'Gaps' },
  { value: 'Inferred', label: 'Inferred' },
  { value: 'Suggested', label: 'Suggested' },
  { value: 'Detected', label: 'Detected' },
];

/**
 * The Review tab's Findings panel (Figma `04 — Handoff` → "Review — Desktop
 * 1440"): To review / Reviewed, then gaps as compact rows with what
 * answering each one does to readiness, then components.
 */
export function FindingsPanel({
  handoffId,
  handoffName,
  gaps,
  components,
  toReviewCount,
  reviewedCount,
  notice,
  reanalysis = null,
}: FindingsPanelProps) {
  // Shared with the navigator over the canvas when there is one.
  const queue = useReviewQueue();
  const [localView, setLocalView] = useState<QueueView>('toReview');
  const [localFilter, setLocalFilter] = useState<QueueFilter>('all');
  const view = queue?.view ?? localView;
  const setView = queue?.setView ?? setLocalView;
  const filter = queue?.filter ?? localFilter;
  const setFilter = queue?.setFilter ?? setLocalFilter;
  const [showChanges, setShowChanges] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [hasOpenedAssistant, setHasOpenedAssistant] = useState(false);
  const [about, setAbout] = useState<AskAbout | null>(null);
  const visibility = useFindingsVisibility();
  // Findings whose reject reason is still being asked stay in the list.
  const [held, setHeld] = useState<ReadonlySet<string>>(new Set());
  const reasonHold = useMemo(
    () => ({
      hold: (key: string) => setHeld((current) => new Set(current).add(key)),
      release: (key: string) =>
        setHeld((current) => {
          const next = new Set(current);
          next.delete(key);
          return next;
        }),
    }),
    [],
  );

  useEffect(
    () =>
      onOpenInPanel((next) => {
        setAbout(next);
        setHasOpenedAssistant(true);
        setIsAssistantOpen(true);
        setShowChanges(false);
      }),
    [],
  );

  // "Review this finding" / "Answer the gap": back to the findings, then to
  // that gap or component (opened). A responsive rule with no component
  // lives on the Responsive tab, so that one isn't claimed here.
  useEffect(
    () =>
      onReviewFinding((source) => {
        if (source.kind !== 'gap' && !source.componentId) return false;
        setIsAssistantOpen(false);
        setShowChanges(false);
        const targetId =
          source.kind === 'gap' ? `issue-${source.findingId}` : `component-${source.componentId}`;
        const reveal = (attempt: number) => {
          const target = document.getElementById(targetId);
          if (!target) {
            if (attempt === 0)
              setView((current) => (current === 'toReview' ? 'reviewed' : 'toReview'));
            if (attempt < 2) window.setTimeout(() => reveal(attempt + 1), 60);
            return;
          }
          target.scrollIntoView({ block: 'start', behavior: 'smooth' });
          const opener = target.querySelector<HTMLButtonElement>(
            '[data-review-nav][aria-expanded="false"]',
          );
          opener?.click();
          opener?.focus({ preventScroll: true });
        };
        window.setTimeout(() => reveal(0), 60);
        return true;
      }),
    [setView],
  );
  const criticalOpenCount = gaps.filter(
    (gap) => gap.severity === 'Critical' && isOpenGap(gap),
  ).length;

  const inView = (status: ReviewStatus) =>
    view === 'toReview' ? status === 'Unreviewed' : status !== 'Unreviewed';
  const gapsInView = gaps.filter(
    (gap) =>
      held.has(`HandoffIssue:${gap.id}`) ||
      (view === 'toReview' ? isOpenGap(gap) : !isOpenGap(gap)),
  );
  const rowsInView = components.map((component) => ({
    component,
    rows: valueRows(component).filter((row) => held.has(row.key) || inView(row.reviewStatus)),
  }));
  const matches = (row: ValueRow) => filter === 'all' || filter === row.provenance;

  // The chips narrow the list to one kind; the counts are for this view.
  const visibleGaps = filter === 'all' || filter === 'gaps' ? gapsInView : [];
  const visibleRows =
    filter === 'gaps'
      ? []
      : rowsInView.map(({ component, rows }) => ({ component, rows: rows.filter(matches) }));
  const visibleComponents = visibleRows
    .filter(({ rows }) => rows.length > 0)
    .map(({ component }) => component);
  const allRows = rowsInView.flatMap(({ rows }) => rows);
  const filterCount: Record<QueueFilter, number> = {
    all: gapsInView.length + allRows.length,
    gaps: gapsInView.length,
    Detected: allRows.filter((row) => row.provenance === 'Detected').length,
    Inferred: allRows.filter((row) => row.provenance === 'Inferred').length,
    Suggested: allRows.filter((row) => row.provenance === 'Suggested').length,
  };

  const items: QueueItem[] = [
    ...visibleGaps.map((gap): QueueItem => ({
      key: `HandoffIssue:${gap.id}`,
      kind: 'gap',
      componentId: null,
      label: gap.title,
    })),
    ...visibleRows.flatMap(({ component, rows }) =>
      rows.map((row): QueueItem => ({
        key: row.key,
        kind: 'value',
        componentId: component.id,
        label: row.label,
      })),
    ),
  ];
  // The navigator lists what the panel lists; nothing while the panel shows
  // the assistant or the re-analysis changes instead.
  const itemsForNavigator = isAssistantOpen || showChanges ? '[]' : JSON.stringify(items);
  const setQueueItems = queue?.setItems;
  useEffect(() => {
    setQueueItems?.(JSON.parse(itemsForNavigator) as QueueItem[]);
  }, [itemsForNavigator, setQueueItems]);
  useEffect(() => () => setQueueItems?.([]), [setQueueItems]);

  // The assistant takes the panel's place (Figma `04 — Handoff /
  // Assistant`), full screen on phones. It stays mounted once opened, so
  // closing it and coming back keeps the conversation.
  const assistant = hasOpenedAssistant ? (
    <div
      className={cn(
        isAssistantOpen
          ? 'fixed inset-0 z-50 flex flex-col bg-white lg:static lg:z-auto lg:h-[calc(100vh-240px)] lg:min-h-[560px] lg:overflow-hidden lg:rounded-[12px] lg:border lg:border-[--color-border] xl:h-[calc(100vh-120px)]'
          : 'hidden',
      )}
    >
      <AssistantPanel
        handoffId={handoffId}
        handoffName={handoffName}
        about={about}
        onClearAbout={() => setAbout(null)}
        onClose={() => setIsAssistantOpen(false)}
      />
    </div>
  ) : null;

  // Same fragment shape in every branch, assistant first, so React keeps it.
  if (isAssistantOpen) return <>{assistant}</>;

  if (showChanges && reanalysis) {
    return (
      <>
        {assistant}
        <aside
          data-findings-panel
          className="flex min-w-0 flex-col overflow-y-auto rounded-[12px] border border-[--color-border] bg-white xl:max-h-[calc(100vh-120px)]"
        >
          <ReanalysisChangesPanel summary={reanalysis} onBack={() => setShowChanges(false)} />
        </aside>
      </>
    );
  }

  return (
    <>
      {assistant}
      {/* Phones and tablets (Figma Mobile 390): no panel frame or header; the
        gaps and components sit straight on the page under the canvas. */}
      <ReasonHoldContext.Provider value={reasonHold}>
        <aside
          data-findings-panel
          className="flex min-w-0 flex-col overflow-hidden rounded-[12px] border border-[--color-border] bg-white max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent xl:max-h-[calc(100vh-120px)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[--color-border] py-3 pl-4 pr-3 max-lg:hidden">
            <h2 className="m-0 text-[14px] font-medium leading-5 text-[--color-text-primary]">
              Findings
            </h2>
            <div
              role="radiogroup"
              aria-label="Show findings"
              className="flex gap-0.5 rounded-[8px] bg-[--color-surface] p-0.5"
            >
              {(
                [
                  { value: 'toReview', label: 'To review', count: toReviewCount },
                  { value: 'reviewed', label: 'Reviewed', count: reviewedCount },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={view === option.value}
                  onClick={() => setView(option.value)}
                  className={cn(
                    'rounded-[4px] border px-3 py-1 text-[14px] font-medium leading-5 tracking-[0.1px]',
                    view === option.value
                      ? 'border-[--color-border] bg-white text-[--color-text-primary]'
                      : 'border-transparent text-[--color-text-secondary]',
                  )}
                >
                  {option.label} {option.count}
                </button>
              ))}
            </div>
            {visibility && (
              <button
                type="button"
                onClick={visibility.hide}
                aria-label="Hide findings panel"
                title="Hide findings"
                className="ml-auto hidden h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[--color-border] text-[14px] font-medium text-[--color-text-primary] hover:bg-[--color-surface] xl:flex"
              >
                »
              </button>
            )}
          </div>
          <div
            role="group"
            aria-label="Filter findings"
            className="flex flex-wrap gap-1.5 border-b border-[--color-border] px-3 py-2 max-lg:hidden"
          >
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={cn(
                  'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium leading-4 tracking-[0.2px] focus-visible:ring-2 focus-visible:ring-[--color-primary]',
                  filter === option.value
                    ? 'border-[--color-text-primary] bg-[--color-text-primary] text-white'
                    : 'border-[--color-border] bg-white text-[--color-text-body] hover:bg-[--color-surface]',
                )}
              >
                {option.label}
                <span
                  className={
                    filter === option.value ? 'text-white/70' : 'text-[--color-text-secondary]'
                  }
                >
                  {filterCount[option.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto px-3 pb-4 pt-3 max-lg:overflow-visible max-lg:px-0 max-lg:pt-0 [&>*]:shrink-0">
            {notice}
            {reanalysis && (
              <ReanalysisNotice summary={reanalysis} onOpen={() => setShowChanges(true)} />
            )}

            {visibleGaps.length > 0 && (
              <>
                <GroupLabel>Gaps · {visibleGaps.length}</GroupLabel>
                <div className="rounded-[8px] border border-[--color-border]">
                  {visibleGaps.map((gap, index) => (
                    <GapCard
                      key={gap.id}
                      gap={gap}
                      isLast={index === visibleGaps.length - 1}
                      impact={
                        !isOpenGap(gap)
                          ? null
                          : gap.severity === 'Critical' && criticalOpenCount === 1
                            ? 'Makes it ready'
                            : gap.delta > 0
                              ? `+${gap.delta}%`
                              : null
                      }
                    />
                  ))}
                </div>
              </>
            )}

            {visibleComponents.length > 0 && (
              <>
                <GroupLabel>Components · {visibleComponents.length}</GroupLabel>
                {visibleComponents.map((component, index) => (
                  <ComponentReviewCard
                    key={component.id}
                    {...component}
                    defaultOpen={index === 0 && view === 'toReview'}
                    provenanceFilter={filter === 'all' || filter === 'gaps' ? null : filter}
                  />
                ))}
              </>
            )}

            {visibleGaps.length === 0 && visibleComponents.length === 0 && !notice && (
              <p className="m-0 flex items-center gap-2 px-1 py-2 text-[14px] leading-5 text-[--color-text-secondary]">
                <CheckCircle2 aria-hidden="true" size={14} />
                {filter !== 'all'
                  ? 'Nothing here in this filter.'
                  : view === 'toReview'
                    ? 'Nothing left to review.'
                    : 'Nothing reviewed yet.'}
                {filter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="font-medium text-[--color-primary] hover:underline"
                  >
                    Show all
                  </button>
                )}
              </p>
            )}
          </div>
          <ShortcutHints />
        </aside>
      </ReasonHoldContext.Provider>
    </>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="m-0 pl-1 pt-0.5 text-[12px] font-medium leading-4 tracking-[0.2px] text-[--color-text-secondary]">
      {children}
    </h3>
  );
}
