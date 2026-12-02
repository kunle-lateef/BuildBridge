'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { Pause, Replay } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

type HeroRecordingProps = {
  /** Holds playback until the hero text has finished its own entrance. */
  startDelayMs?: number;
  className?: string;
};

type PlaybackState = 'waiting' | 'playing' | 'paused' | 'ended' | 'still';

const VIDEO_SRC = '/marketing/hero-review.webm';
const POSTER_SRC = '/marketing/hero-review-poster.png';
const FINAL_SRC = '/marketing/hero-review-final.png';
const DESCRIPTION =
  'The example handoff in BuildBridge goes from Not ready to Ready to share after its critical gap, a missing declined-card state, is answered.';

/**
 * The hero's product window: a recording of the real Review page (made by
 * scripts/capture-hero-recording.ts), not a re-built mock, so it can't drift
 * from the product. It plays once when it scrolls into view and stops on
 * "Ready to share"; Pause/Replay is always available (WCAG 2.2.2), and with
 * reduced motion it never plays and shows the final frame as a still.
 */
export function HeroRecording({ startDelayMs = 0, className }: HeroRecordingProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<PlaybackState>('waiting');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setState('still');
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        timer = setTimeout(() => {
          video.play().then(
            () => setState('playing'),
            // Autoplay can be refused (data saver, browser policy): fall back to the finished still.
            () => setState('still'),
          );
        }, startDelayMs);
      },
      { threshold: 0.4 },
    );
    observer.observe(video);

    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [startDelayMs]);

  function handleControl() {
    const video = videoRef.current;
    if (!video) return;

    if (state === 'playing') {
      video.pause();
      setState('paused');
      return;
    }
    if (state === 'ended' || state === 'still') video.currentTime = 0;
    void video.play().then(() => setState('playing'));
  }

  const isStill = state === 'still';
  const controlLabel = state === 'playing' ? 'Pause' : state === 'paused' ? 'Play' : 'Replay';

  return (
    <figure className={cn('m-0 flex flex-col gap-3', className)}>
      <div className="overflow-hidden rounded-[14px] border border-[--color-border] bg-white shadow-[0_24px_56px_-12px_rgba(15,23,42,0.12)]">
        <div aria-hidden="true" className="flex items-center gap-3 border-b border-[--color-border] bg-[--color-background] px-4 py-2.5">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[--color-border]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[--color-border]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[--color-border]" />
          </span>
          <span className="truncate rounded-[6px] bg-white px-3 py-0.5 font-mono text-[13px] leading-[18px] text-[--color-text-secondary]">
            build-bridge-alpha.vercel.app/handoffs/…
          </span>
        </div>

        {/* Cropped at the fold: the recording is taller than the window; the answer box sits inside it. */}
        <div className="relative aspect-[1216/820] w-full bg-[--color-background]">
          <video
            ref={videoRef}
            className={cn('absolute inset-0 h-full w-full object-cover object-top', isStill && 'invisible')}
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            muted
            playsInline
            preload="metadata"
            aria-label={DESCRIPTION}
            onEnded={() => setState('ended')}
          />
          {isStill && (
            <Image
              src={FINAL_SRC}
              alt={DESCRIPTION}
              fill
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="object-cover object-top"
            />
          )}

          {state !== 'waiting' && (
          <button
            type="button"
            onClick={handleControl}
            className="absolute bottom-4 right-4 inline-flex h-11 items-center gap-2 rounded-full border border-[--color-border] bg-white px-4 text-[14px] font-medium leading-5 text-[--color-text-body] shadow-[0_4px_12px_-2px_rgba(15,23,42,0.12)] transition-colors hover:text-[--color-text-primary] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2"
          >
            {state === 'playing' ? <Pause aria-hidden="true" size={16} /> : <Replay aria-hidden="true" size={16} />}
            {controlLabel === 'Replay' ? 'Replay the example' : controlLabel}
          </button>
          )}
        </div>
      </div>
      <figcaption className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
        {DESCRIPTION} Recorded from BuildBridge.
      </figcaption>
    </figure>
  );
}
