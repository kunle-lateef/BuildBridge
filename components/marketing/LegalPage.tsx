import Link from 'next/link';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { cn } from '@/lib/cn';

export type LegalSection = {
  id: string;
  heading: string;
  body: string[];
  /** One section (and its "On this page" link) is called out. */
  isHighlighted?: boolean;
};

// Each legal page links to the other.
const RELATED: Record<string, { href: string; label: string }> = {
  'Privacy policy': { href: '/terms', label: 'Terms of service' },
  'Terms of service': { href: '/privacy', label: 'Privacy policy' },
};

/**
 * Privacy and Terms — redesign `04 — Legal` (L1 reading layout, locked):
 * numbered "On this page" list beside a 680px article, numbered headings,
 * the key section tinted with a primary rule. No diagrams.
 */
export function LegalPage({ title, description, sections }: { title: string; description: string; sections: LegalSection[] }) {
  const related = RELATED[title];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <MarketingHeader />
      <main className={cn(MARKETING_CONTAINER, 'grid flex-1 grid-cols-1 gap-10 pb-24 pt-16 lg:grid-cols-[280px_minmax(0,720px)] lg:gap-24')}>
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-1">
            <span className="pb-2 text-[12px] leading-4 text-[--color-text-secondary]">On this page</span>
            {sections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={cn(
                  'flex gap-3 rounded-[8px] px-2.5 py-2 text-[14px] leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary]',
                  section.isHighlighted
                    ? 'bg-[--color-background] text-[--color-text-primary]'
                    : 'text-[--color-text-secondary] hover:text-[--color-text-primary]',
                )}
              >
                <span className={cn('font-mono text-[12px] leading-5', section.isHighlighted ? 'text-[--color-primary]' : 'text-[--color-text-muted]')}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                {section.heading}
              </a>
            ))}
          </div>
        </nav>

        <article className="flex max-w-[720px] flex-col gap-10">
          <header className="flex flex-col gap-4">
            <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">Legal</span>
            <h1 className="m-0 text-[36px] font-semibold leading-[44px] tracking-[-1px] text-[--color-text-primary] sm:text-[48px] sm:leading-[56px]">
              {title}
            </h1>
            <p className="m-0 text-[18px] leading-7 text-[--color-text-body]">{description}</p>
            {related && (
              <p className="m-0 text-[14px] leading-5 text-[--color-text-secondary]">
                Also:{' '}
                <Link href={related.href} className="font-medium text-[--color-primary] hover:underline">
                  {related.label}
                </Link>
              </p>
            )}
          </header>
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className={cn(
                'flex scroll-mt-24 flex-col gap-3',
                section.isHighlighted && 'rounded-[12px] border-l-[3px] border-[--color-primary] bg-[--color-primary-light] px-6 py-6 sm:px-8',
              )}
            >
              <h2 id={`${section.id}-heading`} className="m-0 flex items-baseline gap-3 text-[24px] font-semibold leading-8 tracking-[-0.3px] text-[--color-text-primary]">
                <span aria-hidden="true" className="font-mono text-[13px] font-normal leading-[18px] text-[--color-primary]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {section.heading}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="m-0 text-[16px] leading-[26px] text-[--color-text-body]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </main>
      <MarketingFooter />
    </div>
  );
}
