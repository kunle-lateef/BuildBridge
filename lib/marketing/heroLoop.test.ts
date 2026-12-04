import { describe, expect, it } from 'vitest';

import {
  GAP_ANSWER,
  HERO_FIRST_FRAME_MS,
  HERO_LOOP_MS,
  HERO_STILL_MS,
  SCORE_AFTER,
  SCORE_BEFORE,
  heroFrameAt,
  isReadyFrame,
} from './heroLoop';

function framesEvery(stepMs: number) {
  const frames = [];
  for (let t = 0; t < HERO_LOOP_MS; t += stepMs) frames.push({ t, frame: heroFrameAt(t) });
  return frames;
}

describe('heroFrameAt', () => {
  it('shows no score while analysis runs', () => {
    expect(heroFrameAt(500).analyzing).toBe(true);
    expect(heroFrameAt(500).score).toBeNull();
  });

  it('first paint already shows findings and the starting score', () => {
    const frame = heroFrameAt(HERO_FIRST_FRAME_MS);
    expect(frame.analyzing).toBe(false);
    expect(frame.landed).toBeGreaterThan(0);
    expect(frame.score).toBe(SCORE_BEFORE);
  });

  it('only moves the score once the critical gap is answered (readiness formula v1)', () => {
    for (const { t, frame } of framesEvery(50)) {
      if (frame.score !== null && frame.score !== SCORE_BEFORE) {
        expect(frame.gap === 'resolved' || frame.gap === 'resolvedClosed', `score moved at ${t}ms before the gap was answered`).toBe(true);
      }
    }
  });

  it('never changes the score when a value is confirmed or modified', () => {
    expect(heroFrameAt(4500).radius).toBe('Confirmed');
    expect(heroFrameAt(4500).score).toBe(SCORE_BEFORE);
    expect(heroFrameAt(7600).hover).toBe('Modified');
    expect(heroFrameAt(7600).score).toBe(SCORE_BEFORE);
  });

  it('types the whole answer before it is saved', () => {
    expect(heroFrameAt(10100).gapDraft).toBe(GAP_ANSWER);
    expect(heroFrameAt(10100).gap).toBe('open');
  });

  it('the reduced-motion still is the finished review, with no cursor or dialog', () => {
    const frame = heroFrameAt(HERO_STILL_MS);
    expect(isReadyFrame(frame)).toBe(true);
    expect(frame.score).toBe(SCORE_AFTER);
    expect(frame.share).toBe('closed');
  });

  it('only shows the copied state after a link was created', () => {
    const order = framesEvery(50).map(({ frame }) => frame.share);
    expect(order.indexOf('copied')).toBeGreaterThan(order.indexOf('link'));
    expect(order.indexOf('link')).toBeGreaterThan(order.indexOf('confirm'));
  });

  it('wraps around the loop', () => {
    expect(heroFrameAt(HERO_LOOP_MS + 500)).toEqual(heroFrameAt(500));
  });
});
