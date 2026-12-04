// ---------------------------------------------------------------------------
// The home hero's loop: what is on screen at each moment, as a pure function
// of time, so HeroLoop only renders and the rules below can be tested.
//
// Rules the loop follows (hero-loop artifact, approved):
// - Every state shown is one the Review page really has.
// - Readiness moves once, when the critical gap is answered (78% → 85%),
//   as readiness formula v1 does. Confirming or modifying a value never moves it.
// - One thing moves at a time; the checkout screen itself never moves.
// ---------------------------------------------------------------------------

export const HERO_LOOP_MS = 16000;
/** First paint (and link previews) show findings already landed. */
export const HERO_FIRST_FRAME_MS = 3000;
/** Reduced motion: the finished review, before the share dialog opens. */
export const HERO_STILL_MS = 11400;

export const ANALYSIS_STAGES = [
  'Component detection',
  'Specification extraction',
  'State & interaction analysis',
  'Responsive analysis',
  'Gap detection',
] as const;

export const SCORE_BEFORE = 78;
export const SCORE_AFTER = 85;

export const HOVER_BEFORE = 'darkens 8%';
export const HOVER_AFTER = 'darkens 10%';
export const GAP_ANSWER =
  'Show “Your card was declined. Try another card.” above Pay. Keep the form filled in and focus the card number.';

export type CursorTarget =
  | 'start'
  | 'confirm'
  | 'hoverRow'
  | 'modify'
  | 'save'
  | 'gapRow'
  | 'saveAnswer'
  | 'share'
  | 'createLink'
  | 'confirmShare'
  | 'copy';

export type ShareStep = 'closed' | 'panel' | 'confirm' | 'link' | 'copied';

export type HeroFrame = {
  analyzing: boolean;
  stagesDone: number;
  /** How many findings have landed, in landing order (see LANDING_ORDER). */
  landed: number;
  selected: 'radius' | 'hover' | null;
  radius: 'Unreviewed' | 'Confirmed';
  hover: 'Unreviewed' | 'Modified';
  /** The Modify editor's text, or null when the editor is closed. */
  hoverDraft: string | null;
  gap: 'closed' | 'open' | 'resolved' | 'resolvedClosed';
  gapDraft: string;
  /** Null until analysis finishes (the Review page shows no score before). */
  score: number | null;
  share: ShareStep;
  cursor: CursorTarget | null;
  cursorMoveMs: number;
  pressed: CursorTarget | null;
  /** The findings list scrolls what is being edited into view, as the real panel does. */
  panelScroll: 'hover' | 'gap' | null;
  /** The last half second: everything BuildBridge added fades before the loop restarts. */
  fading: boolean;
};

export const LANDING_ORDER = ['radius', 'hover', 'loading', 'pins', 'gap'] as const;

// [start, duration, target]
const MOVES: [number, number, CursorTarget][] = [
  [3300, 0, 'start'],
  [3500, 700, 'confirm'],
  [5000, 600, 'hoverRow'],
  [5900, 400, 'modify'],
  [7000, 400, 'save'],
  [8000, 600, 'gapRow'],
  [9800, 300, 'saveAnswer'],
  [11500, 700, 'share'],
  [12400, 400, 'createLink'],
  [13000, 300, 'confirmShare'],
  [13550, 350, 'copy'],
];

// [start, target]; each press lasts 100ms.
const PRESSES: [number, CursorTarget][] = [
  [4300, 'confirm'],
  [5650, 'hoverRow'],
  [6400, 'modify'],
  [7450, 'save'],
  [8650, 'gapRow'],
  [10150, 'saveAnswer'],
  [12250, 'share'],
  [12850, 'createLink'],
  [13350, 'confirmShare'],
  [13950, 'copy'],
];

const CURSOR_SHOWN = [3300, 14600] as const;

function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function progress(t: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (t - from) / (to - from)));
}

function typed(text: string, t: number, from: number, to: number) {
  return text.slice(0, Math.round(text.length * progress(t, from, to)));
}

export function heroFrameAt(rawT: number): HeroFrame {
  const t = ((rawT % HERO_LOOP_MS) + HERO_LOOP_MS) % HERO_LOOP_MS;
  const analyzing = t < 1600;

  let cursor: CursorTarget | null = null;
  let cursorMoveMs = 0;
  if (t >= CURSOR_SHOWN[0] && t < CURSOR_SHOWN[1]) {
    for (const [start, duration, target] of MOVES) {
      if (t < start) break;
      cursor = target;
      cursorMoveMs = duration;
    }
  }
  const press = PRESSES.find(([start]) => t >= start && t < start + 100);

  const hoverEditing = t >= 6450 && t < 7500;

  let gap: HeroFrame['gap'] = 'closed';
  if (t >= 8700) gap = 'open';
  if (t >= 10200) gap = 'resolved';
  if (t >= 10800) gap = 'resolvedClosed';

  let score: number | null = null;
  if (t >= 2600) {
    score = SCORE_BEFORE + Math.round((SCORE_AFTER - SCORE_BEFORE) * easeInOut(progress(t, 10300, 11200)));
  }

  let share: ShareStep = 'closed';
  if (t >= 12300) share = 'panel';
  if (t >= 12900) share = 'confirm';
  if (t >= 13400) share = 'link';
  if (t >= 14000) share = 'copied';
  if (t >= 15300) share = 'closed';

  return {
    analyzing,
    stagesDone: Math.min(ANALYSIS_STAGES.length, Math.floor(t / 280)),
    landed: analyzing ? 0 : Math.min(LANDING_ORDER.length, 1 + Math.floor((t - 1600) / 180)),
    selected: t >= 1600 && t < 4400 ? 'radius' : t >= 5700 && t < 7500 ? 'hover' : null,
    radius: t >= 4400 ? 'Confirmed' : 'Unreviewed',
    hover: t >= 7500 ? 'Modified' : 'Unreviewed',
    hoverDraft: hoverEditing ? (t < 6550 ? HOVER_BEFORE : typed(HOVER_AFTER, t, 6550, 6950)) : null,
    gap,
    gapDraft: typed(GAP_ANSWER, t, 8900, 9700),
    score,
    share,
    cursor,
    cursorMoveMs,
    pressed: press ? press[1] : null,
    panelScroll: t >= 4700 && t < 7700 ? 'hover' : t >= 8700 && t < 10800 ? 'gap' : null,
    fading: t >= 15300,
  };
}

/** True once the critical gap is answered and the score has finished counting. */
export function isReadyFrame(frame: HeroFrame) {
  return frame.score === SCORE_AFTER;
}
