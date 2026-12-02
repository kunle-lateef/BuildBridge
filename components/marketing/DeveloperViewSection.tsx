import type { ReactNode } from 'react';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { Check, Copy, Download, Globe, Lock, User } from '@/components/ui/icons';
import { ProvenanceBadge } from '@/components/ui/ProvenanceBadge';
import { ReviewStatusBadge } from '@/components/ui/ReviewStatusBadge';
import { cn } from '@/lib/cn';
import type { ProvenanceType } from '@/lib/types';

type ValueRow = { property: string; value: string; provenance: ProvenanceType };

// The public example as it is: only the Pay button's corner radius is decided.
const DECIDED: ValueRow[] = [{ property: 'Corner radius', value: '8px', provenance: 'Detected' }];
const UNDECIDED: ValueRow[] = [
  { property: 'Fill', value: '#4F46E5', provenance: 'Detected' },
  { property: 'Height', value: '56px', provenance: 'Detected' },
  { property: 'Hover', value: 'darkens 8%', provenance: 'Inferred' },
];

// Same format the share page's "Copy as checklist" writes.
const CHECKLIST = [
  '# Ledger · Checkout v3: decided values',
  '',
  '## Pay button',
  '- [ ] Corner radius: 8px',
  '',
  '## Card number field',
  '- [ ] Height: 52px',
  '- [ ] Corner radius: 8px',
  '- [ ] Border: 1px #E1E5EC',
];

const IMPLEMENTED: { label: string; value: string; done: boolean }[] = [
  { label: 'Pay button · Corner radius', value: '8px', done: true },
  { label: 'Card number · Height', value: '52px', done: true },
  { label: 'Card number · Border', value: '1px #E1E5EC', done: true },
  { label: 'Expiry · Width', value: '196px', done: false },
];

/**
 * "What your developer opens" — redesign `01 — Home` → Developer view
 * (skills pass). Four cards, one per thing a developer does with the link.
 * Every proof is a static picture of the real share page: nothing here is a
 * control, so nothing is focusable.
 */
export function DeveloperViewSection() {
  return (
    <section id="developer-view" className="scroll-mt-20">
      <div className={cn(MARKETING_CONTAINER, 'flex flex-col gap-14 py-20')}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,640px)_400px] lg:items-end lg:justify-between lg:gap-16">
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">For developers</span>
            <h2 className="m-0 text-[32px] font-semibold leading-10 tracking-[-1px] text-[--color-text-primary] sm:text-[48px] sm:leading-[56px]">
              What your developer opens
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
              One read-only link with everything you decided, and four ways to work with it.
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-[14px] leading-5 text-[--color-text-body]">
              <li className="inline-flex items-center gap-1.5"><Globe aria-hidden="true" size={15} />Any browser</li>
              <li className="inline-flex items-center gap-1.5"><User aria-hidden="true" size={15} />No account</li>
              <li className="inline-flex items-center gap-1.5"><Lock aria-hidden="true" size={15} />Read-only</li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7" n={1} title="Read what’s decided" body="Decided values first, each with its source. Everything else sits apart, marked to check with you. This is the public example, as it is.">
            <ReadProof />
          </Card>
          <Card className="lg:col-span-5" n={2} title="Copy it the way they work" body="Every decided value as a checklist, or the whole handoff as a Markdown file for a ticket." isDark>
            <CopyProof />
          </Card>
          <Card className="lg:col-span-5" n={3} title="Flag what looks wrong" body="One question about one value, without leaving the page. Your reply shows up right there.">
            <FlagProof />
          </Card>
          <Card className="lg:col-span-7" n={4} title="Mark it implemented" body="They tick values off as they build, and you see the progress.">
            <ImplementedProof />
          </Card>
        </div>
      </div>
    </section>
  );
}

function Card({ n, title, body, isDark = false, className, children }: { n: number; title: string; body: string; isDark?: boolean; className?: string; children: ReactNode }) {
  return (
    <article
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-[20px] border',
        isDark ? 'border-transparent bg-[--color-text-primary]' : 'border-[--color-border] bg-[--color-background]',
        className,
      )}
    >
      <div className={cn('flex flex-col gap-2.5 p-6 sm:p-8', !isDark && 'border-b border-[--color-border] bg-white')}>
        <h3 className="m-0 flex items-baseline gap-2.5">
          <span className={cn('font-mono text-[13px] leading-[18px]', isDark ? 'text-white/60' : 'text-[--color-primary]')}>
            {String(n).padStart(2, '0')}
          </span>
          <span className={cn('text-[20px] font-semibold leading-7', isDark ? 'text-white' : 'text-[--color-text-primary]')}>{title}</span>
        </h3>
        <p className={cn('m-0 max-w-[460px] text-[14px] leading-5', isDark ? 'text-white/[0.72]' : 'text-[--color-text-body]')}>{body}</p>
      </div>
      <div className={cn('flex-1', isDark ? 'pl-6 sm:pl-8' : 'p-5 sm:p-8')}>{children}</div>
    </article>
  );
}

function ReadProof() {
  return (
    <figure className="m-0 overflow-hidden rounded-[12px] border border-[--color-border] bg-white shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)]">
      <figcaption className="sr-only">The example share page: the Pay button with one decided value and three still to check with the designer.</figcaption>
      <div className="flex items-center gap-2 border-b border-[--color-border] px-4 py-3">
        <span className="text-[14px] font-medium leading-5 text-[--color-text-primary]">Ledger · Checkout v3</span>
        <span className="rounded-[4px] bg-[--color-surface] px-1.5 py-0.5 text-[12px] leading-4 text-[--color-text-secondary]">Example</span>
        <span className="ml-auto hidden items-center gap-1.5 text-[14px] leading-5 text-[--color-primary] sm:inline-flex">
          <Copy aria-hidden="true" size={14} />
          Copy as checklist
        </span>
      </div>
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <span className="flex items-baseline gap-2">
          <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">Pay button</span>
          <span className="text-[12px] leading-4 text-[--color-text-secondary]">Button · Checkout</span>
        </span>
        <span className="rounded-[6px] border-l-[3px] border-[--color-primary] bg-[--color-background] px-3 py-2 text-[12px] leading-[18px] text-[--color-text-body]">
          Note from the designer: the label always shows the full total, tax included. Never shorten it to “Pay”.
        </span>
        <div className="overflow-hidden rounded-[8px] border border-[--color-border] text-[14px] leading-5">
          <GroupHeader decided label="Decided" count={DECIDED.length} />
          {DECIDED.map((row) => (
            <ProofRow key={row.property} row={row}>
              <ReviewStatusBadge status="Confirmed" />
            </ProofRow>
          ))}
          <GroupHeader label="Not decided yet · check with the designer" count={UNDECIDED.length} />
          {UNDECIDED.map((row) => (
            <ProofRow key={row.property} row={row} />
          ))}
        </div>
      </div>
    </figure>
  );
}

function GroupHeader({ label, count, decided = false }: { label: string; count: number; decided?: boolean }) {
  return (
    <span className="flex items-center gap-2 border-b border-[--color-border] bg-[--color-background] px-3 py-2 text-[12px] font-medium leading-4 text-[--color-text-primary] [&:not(:first-child)]:border-t">
      <span aria-hidden="true" className={cn('h-2 w-2 rounded-full border border-[--color-text-primary]', decided && 'bg-[--color-text-primary]')} />
      {label}
      <span className="text-[--color-text-muted]">{count}</span>
    </span>
  );
}

function ProofRow({ row, children }: { row: ValueRow; children?: ReactNode }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-[--color-border] px-3 py-2.5 last:border-b-0">
      <span className="w-24 shrink-0 text-[--color-text-secondary] sm:w-32">{row.property}</span>
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-[--color-text-primary]">{row.value}</span>
      <span className="flex shrink-0 flex-wrap items-center gap-2">
        <ProvenanceBadge provenance={row.provenance} />
        {children}
      </span>
    </span>
  );
}

function CopyProof() {
  return (
    <figure className="m-0 overflow-hidden rounded-l-[12px] border border-r-0 border-white/10 bg-white/[0.04]">
      <figcaption className="sr-only">The checklist “Copy as checklist” puts on the clipboard.</figcaption>
      <div className="flex items-center gap-5 border-b border-white/10 px-4 py-3 text-[14px] leading-5">
        <span className="inline-flex items-center gap-1.5 font-medium text-white">
          <Check aria-hidden="true" size={14} />
          Copied
        </span>
        <span className="inline-flex items-center gap-1.5 text-white/60">
          <Download aria-hidden="true" size={14} />
          Download as Markdown
        </span>
      </div>
      <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-[23px] text-white/85">{CHECKLIST.join('\n')}</pre>
    </figure>
  );
}

function FlagProof() {
  return (
    <figure className="m-0 flex flex-col gap-3 rounded-[12px] border border-[--color-border] bg-white p-4 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)]">
      <figcaption className="sr-only">A developer’s flag on the Pay button’s height, with the designer’s reply.</figcaption>
      <span className="flex items-center gap-3 text-[14px] leading-5">
        <span className="text-[--color-text-secondary]">Height</span>
        <span className="font-mono text-[13px] text-[--color-text-primary]">56px</span>
        <span className="ml-auto">
          <ReviewStatusBadge status="Resolved" />
        </span>
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="text-[12px] font-medium leading-4 text-[--color-text-secondary]">Flag from your developer</span>
        <span className="rounded-[8px] bg-[--color-background] px-3 py-2.5 text-[14px] leading-5 text-[--color-text-primary]">
          Is 56px right on phones too? It looks taller than the other buttons at 375.
        </span>
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="text-[12px] font-medium leading-4 text-[--color-primary]">Designer’s reply</span>
        <span className="rounded-[8px] border-l-[3px] border-[--color-primary] bg-[--color-primary-light] px-3 py-2.5 text-[14px] leading-5 text-[--color-text-primary]">
          Yes, 56px on every size: it’s the tap target for the main action.
        </span>
      </span>
    </figure>
  );
}

function ImplementedProof() {
  const done = IMPLEMENTED.filter((item) => item.done).length;
  return (
    <figure className="m-0 grid grid-cols-1 gap-6 rounded-[12px] border border-[--color-border] bg-white p-5 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)] sm:grid-cols-[200px_minmax(0,1fr)] sm:p-6">
      <figcaption className="sr-only">Progress on the example: {done} of 8 decided values marked implemented.</figcaption>
      <span className="flex flex-col gap-3">
        <span className="flex items-baseline gap-2">
          <span className="text-[48px] font-semibold leading-[52px] tracking-[-1px] text-[--color-text-primary]">{done}</span>
          <span className="text-[14px] leading-5 text-[--color-text-body]">of 8 implemented</span>
        </span>
        <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[--color-surface]">
          <span className="block h-full rounded-full bg-[--color-primary]" style={{ width: `${(done / 8) * 100}%` }} />
        </span>
        <span className="inline-flex items-center gap-1.5 text-[12px] leading-4 text-[--color-text-secondary]">
          <Check aria-hidden="true" size={12} />
          Shows on the designer’s side too
        </span>
      </span>
      <ul className="m-0 flex list-none flex-col p-0">
        {IMPLEMENTED.map((item) => (
          <li key={item.label} className="flex items-center gap-3 border-t border-[--color-border] py-2.5 text-[14px] leading-5">
            <span
              aria-hidden="true"
              className={cn(
                'grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border',
                item.done ? 'border-[--color-primary] bg-[--color-primary] text-white' : 'border-[--color-border] bg-white',
              )}
            >
              {item.done && <Check size={11} />}
            </span>
            <span className="min-w-0 flex-1 truncate text-[--color-text-body]">
              {item.label}
              <span className="sr-only">{item.done ? ', implemented' : ', not yet'}</span>
            </span>
            <span className="shrink-0 font-mono text-[13px] text-[--color-text-secondary]">{item.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
