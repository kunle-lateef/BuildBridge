import Link from 'next/link';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { BrandMark } from '@/components/ui/BrandMark';
import { ArrowDown } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

// Columns from the redesign's footer (`01 — Home` → Footer). Legal links sit
// in the bottom row, next to Back to top.
const FOOTER_COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Product',
    links: [
      { href: '/#who-its-for', label: 'Who it’s for' },
      { href: '/#how-it-works', label: 'How it works' },
      { href: '/#trust', label: 'Accuracy' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Get started',
    links: [
      { href: '/sign-up', label: 'Start a handoff' },
      { href: '/example', label: 'Example handoff' },
      { href: '/sign-in', label: 'Sign in' },
    ],
  },
];

const LINK_CLASS =
  'rounded-[4px] text-[14px] leading-5 text-[--color-text-secondary] hover:text-[--color-text-primary] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2';

export function MarketingFooter() {
  return (
    <footer className="border-t border-[--color-border] bg-[--color-background]">
      <div className={cn(MARKETING_CONTAINER, 'flex flex-col gap-14 pb-8 pt-16')}>
        <div className="flex flex-col items-start gap-12 md:flex-row md:justify-between">
          <div className="flex max-w-[320px] flex-col gap-5">
            <BrandMark alt="BuildBridge" size={28} />
            <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
              Designer-to-developer handoff, checked before anyone builds.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-28 gap-y-10">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="flex flex-col gap-3.5">
                <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">{column.title}</span>
                {column.links.map((link) => (
                  <Link key={link.href} href={link.href} className={LINK_CLASS}>
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-5 border-t border-[--color-border] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
            © {new Date().getFullYear()} BuildBridge
          </span>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className={LINK_CLASS}>
              Privacy
            </Link>
            <Link href="/terms" className={LINK_CLASS}>
              Terms
            </Link>
            <a
              href="#"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[--color-border] bg-white px-4 text-[14px] font-medium leading-5 text-[--color-text-primary] hover:border-[--color-text-muted] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary] focus-visible:ring-offset-2"
            >
              Back to top
              <ArrowDown aria-hidden="true" size={14} className="rotate-180" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
