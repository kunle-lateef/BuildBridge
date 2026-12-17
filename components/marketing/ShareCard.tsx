import { ReadinessFill } from '@/components/marketing/ReadinessFill';
import { Lock } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

/** A picture of the share link after its gaps are answered; labelled as an example, nothing in it is a control. */
export function ShareCard({ className }: { className?: string }) {
  return (
    <figure
      className={cn(
        'm-0 flex w-full max-w-[560px] flex-col gap-5 rounded-[16px] bg-white p-7 shadow-[0_24px_56px_-12px_rgba(5,8,30,0.35)]',
        className,
      )}
    >
      <figcaption className="sr-only">
        Example share link for Ledger · Checkout v3, after its gaps are answered.
      </figcaption>
      <div className="flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[16px] font-semibold leading-6 text-[--color-text-primary]">
            Ledger · Checkout v3
          </span>
          <span className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
            Example · after its gaps are answered
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[--color-success-light] px-2.5 py-1 text-[12px] font-medium leading-4 text-[--color-success]">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[--color-success]" />
          Ready
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <span className="flex items-center justify-between text-[14px] leading-5">
          <span className="text-[--color-text-body]">Readiness</span>
          <span className="font-medium text-[--color-text-primary]">No critical gaps open</span>
        </span>
        <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-[--color-surface]">
          <ReadinessFill width="88%" className="bg-[--color-success]" />
        </span>
        <span className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
          Readiness is calculated, never guessed (formula v1).
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate rounded-[8px] border border-[--color-border] bg-[--color-background] px-3 py-2.5 font-mono text-[13px] leading-[18px] text-[--color-text-body]">
          build-bridge-alpha.vercel.app/share/7f3kq9
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[--color-surface] px-2.5 py-1.5 text-[12px] font-medium leading-4 text-[--color-text-secondary]">
          <Lock aria-hidden="true" size={13} />
          Read-only
        </span>
      </div>
      <span className="text-[12px] leading-4 tracking-[0.2px] text-[--color-text-secondary]">
        No account needed · flags come back to you
      </span>
    </figure>
  );
}
