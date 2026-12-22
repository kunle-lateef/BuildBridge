'use client';

import { cn } from '@/lib/cn';

/**
 * Shown in place of a screen image that still won't load after a refresh
 * (Figma `04 — Handoff`, "Phone triage — 1 · Gap step, screen image failed
 * to load" and "Review — Screen image failed to load").
 */
export function ScreenImageFailed({
  screenName,
  hint,
  onRetry,
  className,
}: {
  screenName: string;
  /** One line on what still works without the image. */
  hint: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div role="status" className={cn('flex flex-col items-center justify-center gap-1 px-4 text-center', className)}>
      <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">Couldn’t load the {screenName} screen</span>
      <span className="text-[12px] leading-4 text-[--color-text-secondary]">{hint}</span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-11 items-center text-[14px] font-medium leading-5 text-[--color-primary] underline"
      >
        Try again
      </button>
    </div>
  );
}
