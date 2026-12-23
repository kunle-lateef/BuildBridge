import Link from 'next/link';
import type { ReactNode } from 'react';

import { DeveloperFlagForm } from '@/components/handoff/DeveloperFlagForm';
import { EdgeCasesSection } from '@/components/handoff/EdgeCasesSection';
import { ImplementationNotesSection } from '@/components/handoff/ImplementationNotesSection';
import { RecentUpdatesSection } from '@/components/handoff/RecentUpdatesSection';
import { ResponsiveSection } from '@/components/handoff/ResponsiveSection';
import { ScreenPinProvider } from '@/components/handoff/ScreenPinProvider';
import { WhatsChangedBanner } from '@/components/handoff/WhatsChangedBanner';
import { JumpTo } from '@/components/share/JumpTo';
import { ShareComponentTable, type ShareRow } from '@/components/share/ShareComponentTable';
import { ShareTopBar } from '@/components/share/ShareTopBar';
import { YourFlags } from '@/components/share/YourFlags';
import { buttonVariants } from '@/components/ui/Button';
import { ScreenThumbnailImg } from '@/components/ui/ScreenThumbnailImage';
import { cn } from '@/lib/cn';
import { thumbnailWidth } from '@/lib/screen-thumbnail';
import type { DeveloperHandoffProjection } from '@/lib/share';
import { describeShareReadiness } from '@/lib/share-readiness';

type DeveloperViewProps = {
  projection: DeveloperHandoffProjection;
  /** Present on a live share link; absent in the designer's preview, which turns off marks, flags and "what changed". */
  shareToken?: string;
  downloadHref: string;
  /** Rendered above the top bar, e.g. the preview's "Preview only" notice. */
  notice?: ReactNode;
  /** The public /example page (Figma `05 — Share view / Example handoff`): made-up data, flagging off. */
  isExample?: boolean;
};

const isDecided = (row: ShareRow) => row.reviewStatus === 'Confirmed' || row.reviewStatus === 'Modified';

/**
 * The developer's documentation of one handoff (Figma `05 — Share view`).
 * Both the share link and the designer's preview render this, so the
 * preview can never show something different from what a developer sees.
 * Only lib/share.ts's projection reaches it.
 */
export function DeveloperView({ projection, shareToken, downloadHref, notice, isExample = false }: DeveloperViewProps) {
  const openIssues = projection.issues.filter((issue) => issue.status === 'Open' || issue.status === 'InReview');
  const readiness = describeShareReadiness(projection);
  const screenNameById = new Map(projection.screens.map((screen) => [screen.id, screen.name]));
  const screenNameOf = ({ pinScreenId }: { pinScreenId: string | null }) =>
    pinScreenId ? (screenNameById.get(pinScreenId) ?? null) : null;
  const notesByComponent = new Map(
    projection.notes.filter((note) => note.componentId).map((note) => [note.componentId as string, note.content]),
  );
  const generalNotes = projection.notes.filter((note) => !note.componentId);

  const tables = projection.components.map((component) => {
    const rows: ShareRow[] = [
      ...component.specifications.map((spec) => ({
        findingType: 'Specification' as const,
        id: spec.id,
        property: spec.property,
        value: `${spec.value}${spec.unit ?? ''}`,
        isMono: true,
        provenance: spec.provenance,
        reviewStatus: spec.reviewStatus,
        isImplemented: spec.isImplemented,
      })),
      ...component.states.map((state) => ({
        findingType: 'ComponentState' as const,
        id: state.id,
        property: `${state.name} state`,
        value: state.description ?? '',
        isMono: false,
        provenance: state.provenance,
        reviewStatus: state.reviewStatus,
        isImplemented: state.isImplemented,
      })),
    ];
    return { component, rows };
  });

  const decidedRows = tables.flatMap(({ rows }) => rows.filter(isDecided));
  const implementedCount = decidedRows.filter((row) => row.isImplemented).length;
  const checklist = [
    `# ${projection.name}: decided values`,
    '',
    ...tables.flatMap(({ component, rows }) => {
      const decided = rows.filter(isDecided);
      return decided.length === 0
        ? []
        : [`## ${component.name}`, ...decided.map((row) => `- [${row.isImplemented ? 'x' : ' '}] ${row.property}: ${row.value}`), ''];
    }),
  ].join('\n');

  const nav = [
    { href: '#overview', label: 'Overview' },
    { href: '#screens', label: 'Screens', count: projection.screens.length },
    { href: '#components', label: 'Components', count: projection.components.length },
    { href: '#responsive', label: 'Responsive', count: projection.responsiveRules.length },
    { href: '#edge-cases', label: 'Edge cases', count: projection.issues.length },
    { href: '#notes', label: 'Implementation notes', count: generalNotes.length },
    { href: '#updates', label: 'Recent updates', count: projection.recentUpdates.length },
  ].filter((item) => item.count === undefined || item.count > 0);

  return (
    <ScreenPinProvider>
      <div className="min-h-screen bg-white">
        {notice}
        <ShareTopBar shareToken={shareToken} name={projection.name} checklist={checklist} downloadHref={downloadHref} isExample={isExample} />
        {isExample && (
          <p className="m-0 border-b border-[--color-border] bg-[--color-primary-light] px-5 py-2.5 text-center text-[12px] leading-4 text-[--color-text-body]">
            This is an example handoff with made-up data. It’s what a developer sees when a designer shares a link.
          </p>
        )}
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-10 px-5 py-8 lg:grid-cols-[220px_minmax(0,780px)] lg:px-8">
          <nav aria-label="On this handoff" className="hidden lg:block">
            <div className="sticky top-20 flex flex-col gap-0.5">
              <span className="px-3 pb-2 text-[12px] font-medium leading-4 text-[--color-text-secondary]">On this handoff</span>
              {nav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-[6px] px-3 py-1.5 text-[14px] leading-5 text-[--color-text-secondary] hover:bg-[--color-surface] hover:text-[--color-text-primary]"
                >
                  {item.label}
                  {item.count !== undefined && <span className="text-[12px] leading-4">{item.count}</span>}
                </a>
              ))}
              {shareToken && !isExample && <YourFlags shareToken={shareToken} />}
              {isExample && (
                <div className="mt-4 flex flex-col gap-1 border-t border-[--color-border] px-3 pt-4">
                  <span className="text-[12px] font-medium leading-4 text-[--color-text-secondary]">Flags</span>
                  <p className="m-0 text-[12px] leading-4 text-[--color-text-secondary]">
                    Flagging is off in this example. On a real handoff, developers flag any value and the designer gets it.
                  </p>
                </div>
              )}
            </div>
          </nav>

          <main className="flex min-w-0 flex-col gap-10">
            <section id="overview" className="flex scroll-mt-24 flex-col gap-3 border-b border-[--color-border] pb-6">
              <h1 className="m-0 text-[28px] font-semibold leading-9 text-[--color-text-primary]">{projection.name}</h1>
              {projection.description && (
                <p className="m-0 text-[14px] leading-5 text-[--color-text-secondary]">{projection.description}</p>
              )}
              {shareToken && (
                <WhatsChangedBanner
                  shareToken={shareToken}
                  current={{ readinessScore: projection.readinessScore, issueCount: openIssues.length }}
                />
              )}
              {projection.readinessScore !== null && (
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-3 text-[12px] leading-4">
                    <span className="text-[20px] font-semibold leading-7 text-[--color-text-primary]">{projection.readinessScore}%</span>
                    <span className="h-1 w-20 overflow-hidden rounded-full bg-[--color-surface]">
                      <span
                        className={readiness.isReady ? 'block h-full bg-[--color-success]' : 'block h-full bg-[--color-warning]'}
                        style={{ width: `${projection.readinessScore}%` }}
                      />
                    </span>
                    {/* One run of text, so when it wraps a separator ends the line instead of starting the next. */}
                    <span className="min-w-[240px] flex-1 text-[--color-text-secondary]">
                      <span className={cn('font-medium', readiness.isCritical ? 'text-[--color-error]' : 'text-[--color-text-primary]')}>
                        {readiness.status}
                      </span>
                      {readiness.detail && <>{'\u00a0· '}{readiness.detail}</>}
                      {decidedRows.length > 0 && (
                        <>{'\u00a0· '}{implementedCount} of {decidedRows.length} decided values implemented</>
                      )}
                    </span>
                  </div>
                  <p className="m-0 text-[12px] leading-4 text-[--color-text-secondary]">
                    Build what’s under Decided. Check with the designer before building anything under Not decided yet.
                  </p>
                </div>
              )}
            </section>

            <JumpTo
              targets={nav
                .filter((item) => item.href !== '#overview')
                .flatMap((item) =>
                  item.href === '#components'
                    ? tables.map(({ component }) => ({
                        href: `#component-${component.id}`,
                        label: [component.name, screenNameOf(component)].filter(Boolean).join(' · '),
                        group: item.label,
                      }))
                    : [{ href: item.href, label: item.label }],
                )}
            />

            {projection.screens.length > 0 && (
              <section id="screens" className="flex scroll-mt-24 flex-col gap-3">
                <h2 className="m-0 text-[20px] font-semibold leading-7 text-[--color-text-primary]">Screens</h2>
                <ol className="m-0 flex list-none gap-2 overflow-x-auto p-0 pb-2">
                  {projection.screens.map((screen, index) => {
                    const next = projection.screens[index + 1];
                    const flow = next
                      ? projection.screenFlows.find((candidate) => candidate.sourceScreenName === screen.name && candidate.targetScreenName === next.name)
                      : undefined;
                    return (
                      <li key={screen.id} className="flex shrink-0 items-center gap-2">
                        {/* 120px tall in the screen's own shape (56–200px wide), at
                            least 96px so names wrap between words (P3, Figma 05 — Share view). */}
                        <figure
                          className="m-0 flex flex-col items-start gap-2"
                          style={{ width: Math.max(96, thumbnailWidth(screen.size, 120, 56, 200) ?? 160) }}
                        >
                          <ScreenThumbnailImg
                            src={screen.imageUrl}
                            alt={`${screen.name} screen`}
                            style={{ width: thumbnailWidth(screen.size, 120, 56, 200) ?? 160 }}
                            className="h-[120px] rounded-[8px] border border-[--color-border] bg-[--color-surface] object-cover object-top"
                          />
                          <figcaption className="text-[12px] leading-4 text-[--color-text-body]">{screen.name}</figcaption>
                        </figure>
                        {next && (
                          <span aria-hidden="true" className="flex w-12 flex-col items-center pb-6 text-[12px] leading-4 text-[--color-text-secondary]">
                            →{flow?.label && <span className="text-center">{flow.label}</span>}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {tables.length > 0 && (
              <section id="components" className="flex scroll-mt-24 flex-col gap-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="m-0 text-[20px] font-semibold leading-7 text-[--color-text-primary]">Components</h2>
                  <a
                    href="/#trust"
                    target="_blank"
                    rel="noreferrer"
                    className="relative text-[12px] leading-4 text-[--color-primary] underline before:absolute before:-inset-x-1 before:-inset-y-3.5 before:hidden before:content-[''] max-sm:before:block [@media(pointer:coarse)]:before:block"
                  >
                    What the labels mean
                  </a>
                </div>
                {tables.map(({ component, rows }) => (
                  <ShareComponentTable
                    key={component.id}
                    shareToken={shareToken}
                    id={component.id}
                    name={component.name}
                    type={component.type}
                    screenName={screenNameOf(component)}
                    note={notesByComponent.get(component.id) ?? null}
                    rows={rows}
                  />
                ))}
              </section>
            )}

            <div id="responsive" className="scroll-mt-24">
              <ResponsiveSection shareToken={shareToken} rules={projection.responsiveRules} />
            </div>
            <div id="edge-cases" className="scroll-mt-24">
              <EdgeCasesSection issues={projection.issues} />
            </div>
            <div id="notes" className="scroll-mt-24">
              <ImplementationNotesSection notes={generalNotes} />
            </div>
            <div id="updates" className="scroll-mt-24">
              <RecentUpdatesSection updates={projection.recentUpdates} />
            </div>
            {shareToken && <DeveloperFlagForm shareToken={shareToken} />}
            {/* The side nav (and its "Your flags") is hidden below lg, so phones get the list here. */}
            {shareToken && !isExample && (
              <div className="-mt-4 lg:hidden">
                <YourFlags shareToken={shareToken} />
              </div>
            )}
            {isExample && (
              // Phones (Figma "Example handoff — Mobile 390"): the flagging note and one full-width button.
              <div className="flex flex-col gap-4 sm:hidden">
                <p className="m-0 text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
                  Flagging is off in this example. On a real handoff, developers can flag any value for the designer.
                </p>
                <Link href="/sign-up" className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'w-full')}>
                  Start a handoff
                </Link>
              </div>
            )}
            {isExample && (
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[--color-border] px-5 py-5 max-sm:hidden">
                <div className="flex max-w-[460px] flex-col gap-1">
                  <h2 className="m-0 text-[16px] font-semibold leading-6 text-[--color-text-primary]">Make one for your own screens</h2>
                  <p className="m-0 text-[14px] leading-5 text-[--color-text-secondary]">
                    Upload finished screens. You review what BuildBridge finds, then send the developer a link like this one.
                  </p>
                </div>
                <Link href="/sign-up" className={buttonVariants({ variant: 'primary' })}>Start a handoff</Link>
              </section>
            )}
          </main>
        </div>
      </div>
    </ScreenPinProvider>
  );
}
