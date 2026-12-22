'use client';

import { cn } from '@/lib/cn';
import { screenNameForMessage } from '@/lib/screen-image-state';

/**
 * Shown in place of a screen image that still won't load after a refresh
 * (Figma `04 — Handoff`, the "v2 wording" frames at y=30400). The button says
 * "Reload image" so it can't be mistaken for the analysis banner's
 * "Try again", which uses an analysis.
 */
export function ScreenImageFailed({
  screenName,
  hint,
  onRetry,
  className,
}: {
  screenName: string;
  /** One line on what still works without the image. Leave it out when nothing does. */
  hint?: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div role="status" className={cn('flex flex-col items-center justify-center gap-1 px-4 text-center', className)}>
      <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">
        Couldn’t load the {screenNameForMessage(screenName)} screen
      </span>
      {hint && <span className="text-[12px] leading-4 text-[--color-text-secondary]">{hint}</span>}
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-11 items-center text-[14px] font-medium leading-5 text-[--color-primary] underline"
      >
        Reload image
      </button>
    </div>
  );
}

/** Fills the image's space while the page fetches fresh image links. */
export function ScreenImageReloading({ className }: { className?: string }) {
  return (
    <div role="status" className={cn('flex items-center justify-center px-4 text-center', className)}>
      <span className="text-[12px] leading-4 text-[--color-text-secondary]">Reloading the screen…</span>
    </div>
  );
}
