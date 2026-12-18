import Link from 'next/link';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { HeroLoop } from '@/components/marketing/HeroLoop';
import { buttonVariants } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

/**
 * The home hero, laid out as in Figma (`01 — Home` → Hero): the headline on
 * the left, the explanation and call to action on the right, and the Review
 * window full width underneath, large enough to read.
 *
 * The text is server-rendered and visible on the first frame, so the
 * headline never waits for JavaScript. Only the Review window (HeroLoop)
 * has an entrance: a CSS fade and 12px rise (`.hero-window-in` in
 * globals.css), which reduced motion skips. The loop is an illustration
 * built from product components, not a recording.
 */
export function HeroIntro() {
  return (
    <div className={cn(MARKETING_CONTAINER, 'flex flex-col gap-12 pb-20 pt-16')}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,720px)_400px] lg:items-end lg:justify-between lg:gap-20">
        <h1 className="text-balance text-[length:var(--font-mobile-display-semi-bold-size)] font-semibold leading-[1.2] tracking-[-1.5px] text-[--color-text-primary] sm:text-[length:var(--font-desktop-display-semi-bold-size)] lg:text-[60px] lg:leading-[72px]">
          Design handoffs that show their work.
        </h1>
        <div className="flex flex-col gap-8">
          <p className="text-[16px] leading-6 text-[--color-text-secondary]">
            Upload finished screens. BuildBridge lists the specs, states and breakpoints it finds and labels each one
            detected, inferred or suggested. You confirm them, then share them with your developer.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/sign-up" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
              Start a handoff
            </Link>
            <Link href="/example" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
              See an example handoff
            </Link>
          </div>
        </div>
      </div>

      <div className="hero-window-in min-w-0">
        <HeroLoop />
      </div>
    </div>
  );
}
