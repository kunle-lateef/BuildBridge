import Link from 'next/link';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { SectionEyebrow } from '@/components/marketing/SectionEyebrow';
import { ShareCard } from '@/components/marketing/ShareCard';
import { buttonVariants } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

/**
 * The closing section — Figma `01 — Home` → "Home — closing CTA C". One dark
 * inset band, the same surface as the auth panel: the designer's action first,
 * the example second, one line for developers who arrived with a link, and the
 * example share card as the last picture on the page. The card is the only
 * copy of it on the home page; its readiness bar fills once on scroll.
 */
export function ClosingSection() {
  return (
    <section>
      <div className={cn(MARKETING_CONTAINER, 'pb-20 pt-6 lg:pb-24 lg:pt-8')}>
        <div className="grid grid-cols-1 items-center gap-8 rounded-[20px] bg-[--color-text-primary] px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-12 lg:px-14 lg:py-16">
          <div className="flex flex-col gap-5">
            <SectionEyebrow onDark>Get started</SectionEyebrow>
            <h2 className="m-0 text-balance text-[32px] font-semibold leading-10 tracking-[-1px] text-white sm:text-[48px] sm:leading-[56px]">
              Give developers a handoff they don’t have to double‑check.
            </h2>
            <p className="m-0 text-[16px] leading-6 text-white/[0.72]">
              Upload finished screens, answer the gaps, then share one read-only link.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/sign-up" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                Start a handoff
              </Link>
              <Link
                href="/example"
                className={cn(
                  buttonVariants({ variant: 'secondary', size: 'lg' }),
                  'border-white/25 bg-transparent text-white hover:bg-white/10',
                )}
              >
                See an example handoff
              </Link>
            </div>
            <p className="m-0 text-[14px] leading-5 text-white/60">
              Got a link from a designer? Open it. You don’t need an account.
            </p>
          </div>
          <ShareCard className="justify-self-stretch p-5 sm:p-7 lg:max-w-none" />
        </div>
      </div>
    </section>
  );
}
