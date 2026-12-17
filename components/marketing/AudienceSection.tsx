import type { ReactNode } from 'react';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { SectionEyebrow } from '@/components/marketing/SectionEyebrow';
import { ReviewStatusBadge } from '@/components/ui/ReviewStatusBadge';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { cn } from '@/lib/cn';

type Point = { title: string; description: string };

const DESIGNER_POINTS = [
  {
    title: 'Gaps are flagged for you',
    description:
      'Missing states and breakpoints are listed with a severity, so you answer them before handoff.',
  },
  {
    title: 'Every finding needs your decision',
    description: 'Nothing reaches a developer until you confirm, change or reject it.',
  },
  {
    title: 'Your notes travel with it',
    description: 'A note on a component shows on the developer’s link, next to its values.',
  },
] as const satisfies readonly Point[];

const DEVELOPER_POINTS: Point[] = [
  {
    title: 'Everything on one page',
    description:
      'Specs, states and edge cases in one read-only view, not spread across chat threads.',
  },
  {
    title: 'Ready means ready',
    description: 'A handoff only shows as ready once every critical gap is answered.',
  },
  {
    title: 'No account needed',
    description: 'Open the link in a browser. Flag anything that looks wrong.',
  },
];

const SHARE_SECTIONS = ['Screens', 'Components', 'Responsive', 'Edge cases'];

/**
 * "What designers review, and what developers get" — redesign `01 — Home`
 * → Who it's for (skills pass). One handoff, two sides: the designer's side
 * light, the developer's dark, and the indigo band saying when the link goes
 * out. The example share card now closes the page (ClosingSection), so it
 * appears once. The proofs are static labels, not controls: nothing here
 * pretends to be clickable.
 */
export function AudienceSection() {
  return (
    <section id="who-its-for" className="scroll-mt-20">
      <div
        className={cn(
          MARKETING_CONTAINER,
          'grid grid-cols-1 gap-4 pb-14 pt-20 lg:grid-cols-[minmax(0,640px)_400px] lg:items-end lg:justify-between lg:gap-16',
        )}
      >
        <div className="flex flex-col gap-4">
          <SectionEyebrow>Who it’s for</SectionEyebrow>
          <h2 className="m-0 text-[32px] font-semibold leading-10 tracking-[-1px] text-[--color-text-primary] sm:text-[48px] sm:leading-[56px]">
            What designers review, and what developers get
          </h2>
        </div>
        <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
          One handoff, two sides. Designers decide what’s true; developers build from what’s
          decided.
        </p>
      </div>

      <div className="grid grid-cols-1 border-t border-[--color-border] lg:grid-cols-2">
        <div className="bg-white">
          <div className="ml-auto flex max-w-[620px] flex-col gap-10 px-5 py-16 sm:px-10 lg:pr-16">
            <RoleHeading overline="For designers" title="You decide what’s true." />
            <ol className="m-0 flex list-none flex-col gap-10 p-0">
              <PointRow index={0} point={DESIGNER_POINTS[0]}>
                <span className="inline-flex items-center gap-2.5 rounded-[10px] border border-[--color-border] bg-white px-3.5 py-2.5">
                  <SeverityBadge severity="High" />
                  <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">
                    Tablet breakpoint undefined
                  </span>
                </span>
              </PointRow>
              <PointRow index={1} point={DESIGNER_POINTS[1]}>
                <span className="flex flex-wrap items-center gap-2">
                  <ReviewStatusBadge status="Confirmed" />
                  <ReviewStatusBadge status="Modified" />
                  <ReviewStatusBadge status="Rejected" />
                </span>
              </PointRow>
              <PointRow index={2} point={DESIGNER_POINTS[2]}>
                <span className="flex max-w-[340px] flex-col gap-0.5 rounded-[6px] border border-l-[3px] border-[--color-border] border-l-[--color-primary] bg-white px-3.5 py-2.5">
                  <span className="text-[12px] font-medium leading-4 text-[--color-text-secondary]">
                    Note from the designer
                  </span>
                  <span className="text-[14px] leading-5 text-[--color-text-body]">
                    Keep the total visible on every checkout step.
                  </span>
                </span>
              </PointRow>
            </ol>
          </div>
        </div>

        <div className="bg-[--color-text-primary]">
          <div className="mr-auto flex max-w-[620px] flex-col gap-10 px-5 py-16 sm:px-10 lg:pl-16">
            <RoleHeading overline="For developers" title="You build from what’s decided." isDark />
            <ol className="m-0 flex list-none flex-col gap-10 p-0">
              {DEVELOPER_POINTS.map((point, index) => (
                <PointRow key={point.title} index={index} point={point} isDark>
                  {index === 0 && (
                    <span className="flex flex-wrap gap-1.5">
                      {SHARE_SECTIONS.map((section) => (
                        <span
                          key={section}
                          className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[12px] font-medium leading-4 text-white/85"
                        >
                          {section}
                        </span>
                      ))}
                    </span>
                  )}
                </PointRow>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="bg-[--color-primary]">
        <div className={cn(MARKETING_CONTAINER, 'py-14 lg:py-16')}>
          <div className="flex max-w-[480px] flex-col gap-3.5">
            <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-white/[0.72]">
              The hand-off
            </span>
            <h3 className="m-0 text-[28px] font-semibold leading-9 tracking-[-0.5px] text-white sm:text-[36px] sm:leading-[44px]">
              One link, once it’s ready.
            </h3>
            <p className="m-0 text-[16px] leading-6 text-white/[0.86]">
              When every critical gap is answered, you share one read-only link. Your developer sees
              only what you decided.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function RoleHeading({
  overline,
  title,
  isDark = false,
}: {
  overline: string;
  title: string;
  isDark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span
        className={cn(
          'text-[12px] font-semibold uppercase leading-4 tracking-[1.5px]',
          isDark ? 'text-[--color-primary-light]' : 'text-[--color-primary]',
        )}
      >
        {overline}
      </span>
      <span
        className={cn(
          'text-[28px] font-semibold leading-9 tracking-[-0.5px] sm:text-[36px] sm:leading-[44px]',
          isDark ? 'text-white' : 'text-[--color-text-primary]',
        )}
      >
        {title}
      </span>
    </div>
  );
}

function PointRow({
  index,
  point,
  isDark = false,
  children,
}: {
  index: number;
  point: Point;
  isDark?: boolean;
  children?: ReactNode;
}) {
  return (
    <li className="flex gap-5">
      <span
        className={cn(
          'w-6 shrink-0 pt-1 font-mono text-[13px] leading-[18px]',
          isDark ? 'text-white/50' : 'text-[--color-primary]',
        )}
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="flex flex-col gap-2.5">
        <span
          className={cn(
            'text-[20px] font-semibold leading-7',
            isDark ? 'text-white' : 'text-[--color-text-primary]',
          )}
        >
          {point.title}
        </span>
        <span
          className={cn(
            'text-[16px] leading-6',
            isDark ? 'text-white/[0.72]' : 'text-[--color-text-body]',
          )}
        >
          {point.description}
        </span>
        {children && <span className="pt-1">{children}</span>}
      </span>
    </li>
  );
}
