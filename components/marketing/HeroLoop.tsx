'use client';

import Image from 'next/image';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { buttonVariants } from '@/components/ui/Button';
import { HandoffStatusBadge } from '@/components/ui/HandoffStatusBadge';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Pause,
  Play,
} from '@/components/ui/icons';
import { ProvenanceBadge } from '@/components/ui/ProvenanceBadge';
import { ReviewStatusBadge } from '@/components/ui/ReviewStatusBadge';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { cn } from '@/lib/cn';
import { EXAMPLE } from '@/lib/example/fixture';
import { CHECKOUT_REGIONS, EXAMPLE_SCREEN_SIZE, type Region } from '@/lib/example/screens';
import {
  ANALYSIS_STAGES,
  HERO_FIRST_FRAME_MS,
  HERO_LOOP_MS,
  HERO_STILL_MS,
  HOVER_AFTER,
  HOVER_BEFORE,
  GAP_ANSWER,
  LANDING_ORDER,
  heroFrameAt,
  isReadyFrame,
  type CursorTarget,
  type HeroFrame,
} from '@/lib/marketing/heroLoop';

// The stage is laid out once at this size and scaled to fit from `lg` up.
// Below `lg` the Review window would be too small to read, so phones and
// tablets get the findings panel alone, at full size (as the Review page
// itself does below `lg`).
const STAGE_WIDTH = 1200;
const STAGE_HEIGHT = 760;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

const DESCRIPTION =
  'An illustration of reviewing the example handoff in BuildBridge. Analysis lists findings, the designer confirms one value, corrects another and answers the critical gap, a missing declined-card state. Readiness goes from 78% to 85% and the handoff is ready to share.';

const DECLINED_GAP = EXAMPLE.gaps.find((gap) => gap.key === 'declined')!;
const OTHER_CHECKOUT_GAPS = EXAMPLE.gaps.filter(
  (gap) => gap !== DECLINED_GAP && gap.screen === 'checkout',
);
// Every spec and state of the example, before any review.
const FINDING_COUNT = EXAMPLE.components.reduce(
  (sum, c) => sum + c.specifications.length + c.states.length,
  0,
);
const OPEN_GAP_COUNT = EXAMPLE.gaps.length;

/**
 * The home hero's product window: an illustration of the Review page
 * reviewing the example handoff (approved hero-loop artifact), built from
 * the product's own badges, copy and tokens rather than a screen recording.
 *
 * It loops while visible, pauses when scrolled away or the tab is hidden,
 * and has a Pause control on the hero itself (WCAG 2.2.2). With reduced
 * motion it shows the finished review as a still. The moving parts are
 * hidden from assistive technology; a description stands in for them.
 */
export function HeroLoop({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(HERO_FIRST_FRAME_MS);
  const frameKeyRef = useRef('');
  const [frame, setFrame] = useState<HeroFrame>(() => heroFrameAt(HERO_FIRST_FRAME_MS));
  const [playing, setPlaying] = useState(true);
  const [isStill, setIsStill] = useState(false);
  const [scale, setScale] = useState<number | null>(null);
  const [cursorAt, setCursorAt] = useState({ x: STAGE_WIDTH - 80, y: STAGE_HEIGHT - 40 });
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(new Date().toLocaleDateString());
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timeRef.current = HERO_STILL_MS;
      setFrame(heroFrameAt(HERO_STILL_MS));
      setIsStill(true);
      setPlaying(false);
    }
  }, []);

  // Scale the fixed-size stage to the hero's width from `lg` up.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const fit = () => setScale(desktop.matches ? wrap.clientWidth / STAGE_WIDTH : null);
    const observer = new ResizeObserver(fit);
    observer.observe(wrap);
    desktop.addEventListener('change', fit);
    fit();
    return () => {
      observer.disconnect();
      desktop.removeEventListener('change', fit);
    };
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!playing || !wrap) return;

    let raf = 0;
    let last: number | null = null;
    let inView = true;
    const observer = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      last = null;
    });
    observer.observe(wrap);

    const tick = (now: number) => {
      if (inView && !document.hidden) {
        if (last !== null) timeRef.current = (timeRef.current + (now - last)) % HERO_LOOP_MS;
        last = now;
      } else {
        last = null;
      }
      const next = heroFrameAt(timeRef.current);
      const key = JSON.stringify(next);
      if (key !== frameKeyRef.current) {
        frameKeyRef.current = key;
        setFrame(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [playing]);

  // The cursor glides to whatever it clicks next, measured in stage pixels.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || !frame.cursor || scale === null) return;
    if (frame.cursor === 'start') {
      setCursorAt({ x: STAGE_WIDTH - 80, y: STAGE_HEIGHT - 40 });
      return;
    }
    const target = stage.querySelector<HTMLElement>(`[data-hero-target="${frame.cursor}"]`);
    if (!target) return;
    const s = stage.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    setCursorAt({
      x: (r.left - s.left + r.width / 2) / scale,
      y: (r.top - s.top + r.height * 0.6) / scale,
    });
  }, [frame.cursor, scale]);

  function togglePlaying() {
    setIsStill(false);
    setPlaying((value) => !value);
  }

  const showCursor = frame.cursor !== null && !isStill && scale !== null;

  return (
    <figure className={cn('relative m-0 flex flex-col', className)}>
      <figcaption className="sr-only">{DESCRIPTION}</figcaption>
      <div
        ref={wrapRef}
        className="relative h-[540px] overflow-hidden rounded-[14px] border border-[--color-border] bg-white shadow-[0_24px_56px_-12px_rgba(15,23,42,0.12)] lg:aspect-[1200/760] lg:h-auto"
      >
        <div
          ref={stageRef}
          aria-hidden="true"
          className="flex h-full flex-col bg-white text-[14px] leading-5 text-[--color-text-body] lg:absolute lg:left-0 lg:top-0 lg:grid lg:h-[760px] lg:w-[1200px] lg:origin-top-left lg:grid-rows-[76px_45px_minmax(0,1fr)]"
          style={scale !== null ? { transform: `scale(${scale})` } : undefined}
        >
          <StageHeader frame={frame} />
          <PhoneStatus frame={frame} />
          <StageTabs frame={frame} />
          <div className="flex min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_400px]">
            <Canvas frame={frame} />
            <FindingsPanel frame={frame} />
          </div>
          <ShareDialog frame={frame} today={today} />
          {showCursor && (
            <Cursor
              x={cursorAt.x}
              y={cursorAt.y}
              moveMs={frame.cursorMoveMs}
              pressed={frame.pressed !== null}
            />
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={togglePlaying}
        aria-label={playing ? 'Pause the animation' : 'Play the animation'}
        className="mt-3 inline-flex h-11 items-center gap-2 self-end rounded-full border border-[--color-border] bg-white px-4 text-[14px] font-medium leading-5 text-[--color-text-body] shadow-[0_4px_12px_-2px_rgba(15,23,42,0.12)] transition-colors hover:text-[--color-text-primary] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2 lg:absolute lg:bottom-3 lg:left-4 lg:z-50 lg:mt-0"
      >
        {playing ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
        {playing ? 'Pause' : 'Play'}
      </button>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// Pieces of the stage. All are presentational spans: the stage is
// aria-hidden, so nothing inside it may be focusable.
// ---------------------------------------------------------------------------

function pressed(frame: HeroFrame, target: CursorTarget) {
  return frame.pressed === target ? 'scale-[0.96] brightness-95' : '';
}

function counts(frame: HeroFrame) {
  const reviewed = (frame.radius === 'Confirmed' ? 1 : 0) + (frame.hover === 'Modified' ? 1 : 0);
  const gapsAnswered = frame.gap === 'resolved' || frame.gap === 'resolvedClosed' ? 1 : 0;
  return {
    reviewed,
    decisions: reviewed + gapsAnswered,
    toReview: FINDING_COUNT + OPEN_GAP_COUNT - reviewed - gapsAnswered,
  };
}

function handoffStatus(frame: HeroFrame) {
  if (frame.analyzing) return 'Analyzing' as const;
  return isReadyFrame(frame) ? ('Ready' as const) : ('NeedsReview' as const);
}

function ReadinessMeter({ frame, wide = false }: { frame: HeroFrame; wide?: boolean }) {
  const ready = isReadyFrame(frame);
  const score = frame.score ?? 0;
  return (
    <span
      className={cn(
        'relative block shrink-0 rounded-full bg-[--color-surface]',
        wide ? 'h-1.5 w-20' : 'h-1 w-[72px]',
      )}
    >
      <span
        className={cn(
          'block h-full rounded-full',
          ready ? 'bg-[--color-success]' : 'bg-[--color-warning]',
        )}
        style={{ width: `${score}%`, transition: `width 200ms ${EASE}` }}
      />
      {!ready && (
        <span
          className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-full bg-[--color-error]"
          style={{ left: `${score}%` }}
        />
      )}
    </span>
  );
}

function StageHeader({ frame }: { frame: HeroFrame }) {
  const ready = isReadyFrame(frame);
  // Same total as the To review count: gaps count as findings to review,
  // as on the real Review page header.
  const { decisions } = counts(frame);
  return (
    <div className="hidden items-center gap-4 border-b border-[--color-border] px-6 lg:flex">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <span className="text-[20px] font-semibold leading-7 text-[--color-text-primary]">
            {EXAMPLE.name}
          </span>
          <HandoffStatusBadge status={handoffStatus(frame)} />
        </div>
        {frame.score === null ? (
          <span className="text-[12px] leading-4 text-[--color-text-secondary]">
            Readiness appears when analysis finishes.
          </span>
        ) : (
          <span className="flex items-center gap-3 text-[12px] leading-4 text-[--color-text-secondary]">
            {ready ? (
              <span className="text-[14px] font-semibold leading-5 text-[--color-text-primary]">
                Ready to share
              </span>
            ) : (
              <>
                <span className="text-[14px] font-semibold leading-5 text-[--color-text-primary]">
                  Not ready
                </span>
                <span className="text-[14px] leading-5 text-[--color-error]">
                  1 critical gap blocks sharing
                </span>
              </>
            )}
            <ReadinessMeter frame={frame} />
            <span className="tabular-nums">
              {frame.score}% readiness · {decisions} of {FINDING_COUNT + OPEN_GAP_COUNT} reviewed
            </span>
          </span>
        )}
      </div>
      <span
        data-hero-target="share"
        className={cn(
          buttonVariants({ variant: 'secondary' }),
          'transition-transform duration-100',
          pressed(frame, 'share'),
        )}
      >
        Share handoff
      </span>
    </div>
  );
}

/** Phones and tablets: the Review page's status card, in place of the header. */
function PhoneStatus({ frame }: { frame: HeroFrame }) {
  const ready = isReadyFrame(frame);
  // Same total as the To review count: gaps count as findings to review,
  // as on the real Review page header.
  const { decisions } = counts(frame);
  return (
    <div className="flex flex-col gap-1.5 border-b border-[--color-border] px-4 py-3 lg:hidden">
      <div className="flex items-center gap-3">
        <span className="whitespace-nowrap text-[20px] font-semibold leading-7 text-[--color-text-primary]">
          {frame.score === null ? 'Analyzing' : ready ? 'Ready to share' : 'Not ready'}
        </span>
        {frame.score !== null && <ReadinessMeter frame={frame} wide />}
        <span className="flex-1" />
        <HandoffStatusBadge status={handoffStatus(frame)} />
      </div>
      {frame.score === null ? (
        <span className="text-[14px] leading-5 text-[--color-text-secondary]">
          Readiness appears when analysis finishes.
        </span>
      ) : (
        <>
          {!ready && (
            <span className="text-[14px] font-medium leading-5 text-[--color-error]">
              1 critical gap blocks sharing
            </span>
          )}
          <span className="text-[14px] tabular-nums leading-5 text-[--color-text-secondary]">
            {frame.score}% readiness · {decisions} of {FINDING_COUNT + OPEN_GAP_COUNT} reviewed
          </span>
        </>
      )}
    </div>
  );
}

function StageTabs({ frame }: { frame: HeroFrame }) {
  // Before the first analysis finishes the Review page has only these three tabs.
  const tabs: { label: string; count?: number }[] = frame.analyzing
    ? [{ label: 'Review' }, { label: 'Screens', count: EXAMPLE.screens.length }, { label: 'Notes' }]
    : [
        { label: 'Review', count: counts(frame).toReview },
        { label: 'Screens', count: EXAMPLE.screens.length },
        { label: 'Responsive', count: EXAMPLE.responsiveRules.length },
        { label: 'Developer feedback', count: 0 },
        { label: 'History' },
        { label: 'Notes' },
      ];
  return (
    <div className="hidden items-end gap-6 border-b border-[--color-border] px-6 lg:flex">
      {tabs.map((tab, index) => (
        <span
          key={tab.label}
          className={cn(
            'flex items-baseline gap-1.5 whitespace-nowrap pb-3',
            index === 0
              ? '-mb-px border-b-2 border-[--color-primary] font-medium text-[--color-text-primary]'
              : 'text-[--color-text-secondary]',
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className="text-[12px] font-normal tabular-nums leading-4 text-[--color-text-secondary]">
              {tab.count}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

// Pins sit in the screen's right margin, level with the component they
// point at, and stay neutral: provenance colour belongs to ProvenanceBadge.
const PINS: { n: number; region: Region }[] = [
  { n: 1, region: CHECKOUT_REGIONS.payButton },
  { n: 2, region: CHECKOUT_REGIONS.cardNumber },
  { n: 3, region: CHECKOUT_REGIONS.expiry },
  { n: 4, region: CHECKOUT_REGIONS.orderSummary },
];

function regionStyle(region: Region, inset = 6) {
  const { width, height } = EXAMPLE_SCREEN_SIZE;
  return {
    left: `${((region.x - inset) / width) * 100}%`,
    top: `${((region.y - inset) / height) * 100}%`,
    width: `${((region.width + inset * 2) / width) * 100}%`,
    height: `${((region.height + inset * 2) / height) * 100}%`,
  };
}

function Canvas({ frame }: { frame: HeroFrame }) {
  const pinsIn = frame.landed > LANDING_ORDER.indexOf('pins') && !frame.fading;
  const outlined =
    !frame.fading && (frame.selected !== null || frame.gap === 'open' || frame.gap === 'resolved');
  return (
    <div className="hidden min-h-0 flex-col bg-[--color-background] lg:flex">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-[--color-border] bg-white px-4">
        <span className="grid h-6 w-6 place-items-center rounded-[6px] border border-[--color-border] text-[--color-text-secondary]">
          <ArrowRight size={12} className="rotate-180" />
        </span>
        <span className="font-medium text-[--color-text-primary]">Checkout</span>
        <span className="text-[12px] leading-4 text-[--color-text-secondary]">
          2 of {EXAMPLE.screens.length}
        </span>
        <span className="grid h-6 w-6 place-items-center rounded-[6px] border border-[--color-border] text-[--color-text-secondary]">
          <ArrowRight size={12} />
        </span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div className="relative h-[540px] w-[432px] overflow-hidden rounded-[16px]">
          <Image
            src="/example/checkout.png"
            alt=""
            width={432}
            height={540}
            priority
            className="h-full w-full"
          />
          <span
            className="absolute inset-x-0 h-0.5 bg-[--color-primary] shadow-[0_0_12px_rgba(43,72,200,0.45)]"
            style={{
              top: frame.analyzing ? '100%' : '0%',
              opacity: frame.analyzing ? 1 : 0,
              transition: frame.analyzing ? `top 1300ms ${EASE}` : 'none',
            }}
          />
          <span
            className="absolute rounded-[12px] border-[1.5px] border-[--color-primary]"
            style={{
              ...regionStyle(CHECKOUT_REGIONS.payButton),
              opacity: outlined ? 1 : 0,
              transition: `opacity 240ms ${EASE}`,
            }}
          />
          {PINS.map(({ n, region }, index) => (
            <span
              key={n}
              className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-[--color-text-primary] bg-white text-[12px] font-semibold leading-4 text-[--color-text-primary] shadow-[0_2px_6px_rgba(15,23,42,0.18)]"
              style={{
                left: 'calc(100% - 16px)',
                top: `${((region.y + region.height / 2) / EXAMPLE_SCREEN_SIZE.height) * 100}%`,
                opacity: pinsIn ? 1 : 0,
                scale: pinsIn ? '1' : '0.6',
                transition: `opacity 240ms ${EASE} ${index * 60}ms, scale 240ms ${EASE} ${index * 60}ms`,
              }}
            >
              {n}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function FindingsPanel({ frame }: { frame: HeroFrame }) {
  const { toReview, decisions } = counts(frame);
  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white lg:border-l lg:border-[--color-border]">
      <div className="hidden h-[53px] shrink-0 items-center justify-between gap-3 border-b border-[--color-border] pl-4 pr-3 lg:flex">
        <span className="font-medium text-[--color-text-primary]">
          {frame.analyzing ? 'Analysis' : 'Findings'}
        </span>
        {!frame.analyzing && (
          <span className="flex gap-0.5 rounded-[8px] bg-[--color-surface] p-0.5">
            <span className="rounded-[4px] border border-[--color-border] bg-white px-3 py-1 font-medium tabular-nums text-[--color-text-primary]">
              To review {toReview}
            </span>
            <span className="rounded-[4px] border border-transparent px-3 py-1 font-medium tabular-nums text-[--color-text-secondary]">
              Reviewed {decisions}
            </span>
          </span>
        )}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {frame.analyzing ? (
          <AnalysisList frame={frame} />
        ) : (
          <div
            // How far the list scrolls to bring what is being edited into view (phones show more above it).
            className="flex flex-col gap-3 px-3 pb-4 pt-3 [--scroll-gap:150px] [--scroll-hover:250px] lg:[--scroll-gap:0px] lg:[--scroll-hover:170px] [&>*]:shrink-0"
            style={{
              opacity: frame.fading ? 0 : 1,
              transform: frame.panelScroll
                ? `translateY(calc(-1 * var(--scroll-${frame.panelScroll})))`
                : 'none',
              transition: `opacity 500ms ${EASE}, transform 250ms ${EASE}`,
            }}
          >
            <GroupLabel>Gaps · {OTHER_CHECKOUT_GAPS.length + 1}</GroupLabel>
            <div className="rounded-[8px] border border-[--color-border]">
              <DeclinedGap frame={frame} />
              {OTHER_CHECKOUT_GAPS.map((gap, index) => (
                <Landing key={gap.key} frame={frame} at="pins">
                  <div
                    className={cn(
                      'flex items-center gap-2 p-3',
                      index < OTHER_CHECKOUT_GAPS.length - 1 && 'border-b border-[--color-border]',
                    )}
                  >
                    <SeverityBadge severity={gap.severity} />
                    <span className="min-w-0 flex-1 truncate font-medium text-[--color-text-primary]">
                      {gap.title}
                    </span>
                    <ArrowRight size={16} className="shrink-0 text-[--color-text-secondary]" />
                  </div>
                </Landing>
              ))}
            </div>
            <GroupLabel>Components · {EXAMPLE.components.length}</GroupLabel>
            <PayButtonCard frame={frame} />
          </div>
        )}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </div>
    </div>
  );
}

function AnalysisList({ frame }: { frame: HeroFrame }) {
  return (
    <ul className="m-0 list-none py-2 pl-0">
      {ANALYSIS_STAGES.map((label, index) => {
        const status =
          index < frame.stagesDone ? 'done' : index === frame.stagesDone ? 'running' : 'pending';
        return (
          <li
            key={label}
            className={cn(
              'flex items-center gap-3 px-4 py-2.5',
              status === 'running'
                ? 'bg-[--color-background] text-[--color-text-primary]'
                : 'text-[--color-text-secondary]',
              status === 'done' && 'text-[--color-text-body]',
            )}
          >
            {status === 'done' && (
              <CheckCircle2 size={16} className="shrink-0 text-[--color-text-body]" />
            )}
            {status === 'running' && (
              <Clock size={16} className="shrink-0 text-[--color-primary]" />
            )}
            {status === 'pending' && (
              <Circle size={16} className="shrink-0 text-[--color-text-dismissed]" />
            )}
            <span className="flex-1">{label}</span>
            <span className="text-[12px] leading-4 text-[--color-text-secondary]">
              {status === 'done' && index === 0 && `${EXAMPLE.components.length} components`}
              {status === 'running' && 'In progress'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <span className="pl-1 pt-0.5 text-[12px] font-medium leading-4 tracking-[0.2px] text-[--color-text-secondary]">
      {children}
    </span>
  );
}

/** Fades and slides a finding in once its turn in LANDING_ORDER comes. */
function Landing({
  frame,
  at,
  children,
}: {
  frame: HeroFrame;
  at: (typeof LANDING_ORDER)[number];
  children: ReactNode;
}) {
  const isIn = frame.landed > LANDING_ORDER.indexOf(at);
  return (
    <div
      style={{
        opacity: isIn ? 1 : 0,
        transform: isIn ? 'none' : 'translateX(12px)',
        transition: isIn ? `opacity 240ms ${EASE}, transform 240ms ${EASE}` : 'none',
      }}
    >
      {children}
    </div>
  );
}

function Caret() {
  return (
    <span className="ml-px inline-block h-[15px] w-px translate-y-[3px] bg-[--color-text-primary]" />
  );
}

function DeclinedGap({ frame }: { frame: HeroFrame }) {
  const isOpen = frame.gap === 'open' || frame.gap === 'resolved';
  const isResolved = frame.gap === 'resolved' || frame.gap === 'resolvedClosed';

  if (!isOpen) {
    return (
      <Landing frame={frame} at="gap">
        <div
          data-hero-target="gapRow"
          className={cn(
            'flex items-center gap-2 border-b border-[--color-border] p-3 transition-colors',
            frame.pressed === 'gapRow' && 'bg-[--color-background]',
          )}
        >
          <SeverityBadge severity="Critical" />
          <span className="min-w-0 flex-1 truncate font-medium text-[--color-text-primary]">
            {DECLINED_GAP.title}
          </span>
          {isResolved ? (
            <ReviewStatusBadge status="Resolved" />
          ) : (
            <span className="flex shrink-0 items-center gap-0.5 text-[12px] font-medium leading-4 tracking-[0.2px] text-[--color-success]">
              <ArrowRight size={12} />
              Makes it ready
            </span>
          )}
          <ArrowRight size={16} className="shrink-0 text-[--color-text-secondary]" />
        </div>
      </Landing>
    );
  }

  return (
    <div className="m-[-1px] flex flex-col gap-2 rounded-[8px] border-[1.5px] border-[--color-error] bg-white p-3">
      <div className="flex flex-wrap items-center gap-2 text-[12px] leading-4 text-[--color-text-secondary]">
        <SeverityBadge severity="Critical" />
        <ProvenanceBadge provenance={DECLINED_GAP.provenance} />
        <span>Checkout · Pay button</span>
        <ArrowRight size={16} className="ml-auto rotate-90" />
      </div>
      <span className="pt-1 text-[16px] font-semibold leading-6 text-[--color-text-primary]">
        {DECLINED_GAP.title}
      </span>
      <span className="text-[--color-text-secondary]">{DECLINED_GAP.description}</span>
      <span className="text-[--color-text-secondary]">
        <span className="font-semibold text-[--color-text-body]">Suggested fix:</span>{' '}
        {DECLINED_GAP.recommendation}
      </span>
      {isResolved ? (
        <span className="flex flex-col gap-1 pt-1">
          <ReviewStatusBadge status="Resolved" />
          <span>
            <span className="font-medium">Your answer:</span> {GAP_ANSWER}
          </span>
        </span>
      ) : (
        <>
          <span className="text-[12px] font-medium leading-4 text-[--color-text-body]">
            → Answering this makes the handoff ready
          </span>
          <span className="pt-2 font-medium text-[--color-text-body]">Your answer</span>
          <span className="min-h-[104px] rounded-[8px] border border-[--color-border] bg-white px-3 py-2.5">
            {frame.gapDraft}
            <Caret />
          </span>
          <span className="text-[12px] leading-4 text-[--color-text-secondary]">
            Developers see this as the confirmed behavior.
          </span>
          <span className="flex items-center gap-1 pt-1">
            <span
              data-hero-target="saveAnswer"
              className={cn(
                buttonVariants({ variant: 'primary' }),
                'transition-transform duration-100',
                pressed(frame, 'saveAnswer'),
              )}
            >
              Save answer
            </span>
            <span className={buttonVariants({ variant: 'ghost' })}>Cancel</span>
          </span>
        </>
      )}
    </div>
  );
}

const DECISION_BUTTON =
  'inline-flex h-[30px] items-center rounded-[8px] border bg-white px-3 font-medium tracking-[0.1px] transition-transform duration-100';

function FindingRow({
  frame,
  label,
  value,
  mono = false,
  status,
  isSelected,
  rowTarget,
  draft = null,
  confirmTarget,
  modifyTarget,
}: {
  frame: HeroFrame;
  label: string;
  value: string;
  mono?: boolean;
  status: 'Unreviewed' | 'Confirmed' | 'Modified';
  isSelected: boolean;
  rowTarget?: CursorTarget;
  draft?: string | null;
  confirmTarget?: CursorTarget;
  modifyTarget?: CursorTarget;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 px-4 py-2 pr-3 transition-colors',
        isSelected && 'bg-[--color-background]',
      )}
    >
      <span data-hero-target={rowTarget} className="flex items-center gap-2">
        <span className="w-[96px] shrink-0 truncate text-[--color-text-secondary]">{label}</span>
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-[--color-text-primary]',
            mono && 'font-mono text-[13px] leading-[18px]',
          )}
        >
          {value}
        </span>
        {status === 'Unreviewed' ? (
          <span className="shrink-0 text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
            Not reviewed
          </span>
        ) : (
          <ReviewStatusBadge status={status} />
        )}
      </span>
      {isSelected && draft === null && (
        <span className="flex gap-2 pl-[104px]">
          <span
            data-hero-target={confirmTarget}
            className={cn(
              DECISION_BUTTON,
              'border-[--color-success] text-[--color-success]',
              confirmTarget && pressed(frame, confirmTarget),
            )}
          >
            Confirm
          </span>
          <span
            data-hero-target={modifyTarget}
            className={cn(
              DECISION_BUTTON,
              'border-[--color-border] text-[--color-text-body]',
              modifyTarget && pressed(frame, modifyTarget),
            )}
          >
            Modify
          </span>
          <span className={cn(DECISION_BUTTON, 'border-[--color-border] text-[--color-text-body]')}>
            Reject
          </span>
        </span>
      )}
      {isSelected && draft !== null && (
        <span className="flex flex-col gap-2 pl-[104px]">
          <span className="min-h-[60px] rounded-[8px] border-2 border-[--color-primary] bg-white px-3 py-2 font-mono text-[13px] leading-[18px] text-[--color-text-primary]">
            {draft === HOVER_BEFORE ? (
              <span className="bg-[--color-primary-light]">{draft}</span>
            ) : (
              draft
            )}
            <Caret />
          </span>
          <span className="flex gap-2">
            <span
              data-hero-target="save"
              className={cn(
                buttonVariants({ variant: 'primary', size: 'sm' }),
                'transition-transform duration-100',
                pressed(frame, 'save'),
              )}
            >
              Save change
            </span>
            <span className={buttonVariants({ variant: 'secondary', size: 'sm' })}>Cancel</span>
          </span>
        </span>
      )}
    </div>
  );
}

function ProvenanceGroup({
  provenance,
  count,
}: {
  provenance: 'Detected' | 'Inferred' | 'Suggested';
  count: number;
}) {
  return (
    <span className="flex items-center gap-2 px-4 pb-0.5 pt-2">
      <ProvenanceBadge provenance={provenance} />
      <span className="text-[12px] leading-4 text-[--color-text-secondary]">{count}</span>
    </span>
  );
}

function PayButtonCard({ frame }: { frame: HeroFrame }) {
  const payButton = EXAMPLE.components[0];
  const loading = payButton?.states.find((state) => state.name === 'Loading');
  return (
    <Landing frame={frame} at="radius">
      <div className="overflow-hidden rounded-[8px] border-[1.5px] border-[--color-primary] bg-white">
        <span className="flex items-center gap-3 border-b border-[--color-border] px-4 py-3">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px] border-[--color-text-primary] text-[12px] font-semibold leading-4 text-[--color-text-primary]">
            1
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-medium text-[--color-text-primary]">
              {payButton?.name}
            </span>
            <span className="truncate text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
              {payButton?.type} · {payButton?.specifications.length} specs ·{' '}
              {payButton?.states.length} states
            </span>
          </span>
          <ArrowDown size={16} className="shrink-0 text-[--color-text-secondary]" />
        </span>
        <span className="block px-4 pb-0.5 pt-3 text-[12px] font-medium leading-4 tracking-[0.2px] text-[--color-text-primary]">
          Specifications
        </span>
        <ProvenanceGroup provenance="Detected" count={3} />
        <FindingRow
          frame={frame}
          label="Corner radius"
          value="8px"
          mono
          status={frame.radius}
          isSelected={frame.selected === 'radius'}
          confirmTarget="confirm"
        />
        <Landing frame={frame} at="hover">
          <ProvenanceGroup provenance="Inferred" count={1} />
          <FindingRow
            frame={frame}
            label="Hover"
            value={frame.hover === 'Modified' ? HOVER_AFTER : HOVER_BEFORE}
            mono
            status={frame.hover}
            isSelected={frame.selected === 'hover'}
            rowTarget="hoverRow"
            draft={frame.hoverDraft}
            modifyTarget="modify"
          />
        </Landing>
        <Landing frame={frame} at="loading">
          <span className="block px-4 pb-0.5 pt-3 text-[12px] font-medium leading-4 tracking-[0.2px] text-[--color-text-primary]">
            States
          </span>
          <ProvenanceGroup provenance="Suggested" count={1} />
          <FindingRow
            frame={frame}
            label="Loading"
            value={loading?.description ?? ''}
            status="Unreviewed"
            isSelected={false}
          />
        </Landing>
      </div>
    </Landing>
  );
}

function ShareDialog({ frame, today }: { frame: HeroFrame; today: string }) {
  const isOpen = frame.share !== 'closed';
  const hasLink = frame.share === 'link' || frame.share === 'copied';
  return (
    <div className="hidden lg:contents">
      <span
        className="absolute inset-0 z-20 bg-[--color-text-primary]"
        style={{ opacity: isOpen ? 0.4 : 0, transition: `opacity 200ms ${EASE}` }}
      />
      <div
        className="absolute left-1/2 top-1/2 z-20 flex w-[512px] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-[12px] bg-white p-6 shadow-lg"
        style={{
          opacity: isOpen ? 1 : 0,
          scale: isOpen ? '1' : '0.98',
          transition: `opacity 200ms ${EASE}, scale 200ms ${EASE}`,
        }}
      >
        <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">
          Share handoff
        </span>
        <span className="flex items-center gap-3">
          <span
            data-hero-target="createLink"
            className={cn(
              buttonVariants({ variant: 'cta' }),
              'transition-transform duration-100',
              pressed(frame, 'createLink'),
            )}
          >
            Share Handoff
          </span>
          <span className="text-[--color-primary] underline">Download as Markdown</span>
        </span>
        {hasLink && (
          <span className="flex flex-col gap-2 rounded-[--radius-lg] border border-[--color-primary] bg-[--color-primary-light] p-3">
            <span className="text-[--color-primary-dark]">
              Copy this link now — it won’t be shown again.
            </span>
            <span className="flex items-center gap-2">
              <span className="flex-1 truncate rounded-[--radius-sm] bg-[--color-background] px-2 py-1 font-mono text-[--color-text-body]">
                https://build-bridge-alpha.vercel.app/share/7f3kq9…
              </span>
              <span
                data-hero-target="copy"
                className={cn(
                  buttonVariants({ variant: 'secondary', size: 'sm' }),
                  'transition-transform duration-100',
                  pressed(frame, 'copy'),
                )}
              >
                {frame.share === 'copied' ? <Check size={14} /> : <Copy size={14} />}
              </span>
            </span>
          </span>
        )}
        {hasLink && (
          <span className="flex items-center justify-between rounded-[--radius-md] border border-[--color-border] px-3 py-2">
            <span className="text-[--color-text-secondary]">Active — created {today}</span>
            <span className={buttonVariants({ variant: 'secondary', size: 'sm' })}>Revoke</span>
          </span>
        )}
      </div>

      {/* ShareLinkPanel asks before it creates a link (ConfirmDialog). */}
      <span
        className="absolute inset-0 z-30 bg-[--color-text-primary]"
        style={{
          opacity: frame.share === 'confirm' ? 0.4 : 0,
          transition: `opacity 200ms ${EASE}`,
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 z-30 flex w-[460px] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-[12px] bg-white p-6 shadow-lg"
        style={{ opacity: frame.share === 'confirm' ? 1 : 0, transition: `opacity 200ms ${EASE}` }}
      >
        <span className="flex flex-col gap-3">
          <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">
            Share this handoff?
          </span>
          <span>
            Anyone with the link can view the confirmed specs, components, and states — no
            BuildBridge account required. You can revoke it any time.
          </span>
        </span>
        <span className="flex justify-end gap-2">
          <span className={buttonVariants({ variant: 'secondary' })}>Cancel</span>
          <span
            data-hero-target="confirmShare"
            className={cn(
              buttonVariants({ variant: 'primary' }),
              'transition-transform duration-100',
              pressed(frame, 'confirmShare'),
            )}
          >
            Share
          </span>
        </span>
      </div>
    </div>
  );
}

function Cursor({
  x,
  y,
  moveMs,
  pressed: isPressed,
}: {
  x: number;
  y: number;
  moveMs: number;
  pressed: boolean;
}) {
  return (
    <span
      className="pointer-events-none absolute left-0 top-0 z-40 drop-shadow-[0_2px_3px_rgba(15,23,42,0.3)]"
      style={{
        transform: `translate(${x - 2}px, ${y - 2}px)`,
        transition: `transform ${moveMs}ms ${EASE}`,
      }}
    >
      <svg
        width="20"
        height="24"
        viewBox="0 0 18 22"
        className="origin-[2px_2px] transition-transform duration-100"
        style={{ transform: isPressed ? 'scale(0.88)' : 'none' }}
      >
        {/* Fill and stroke are the white surface and primary-text tokens. */}
        <path
          d="M2 2v16l4.2-3.9 2.9 6.4 2.6-1.2-2.9-6.3H15z"
          fill="white"
          stroke="var(--color-text-primary)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
