import Link from 'next/link';

import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { buttonVariants } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

// The approved answers (code-phase-plan.md §9); Q1 uses the wording locked
// in the redesign.
const FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: 'What happens if my design doesn’t show every state?',
    answer:
      'BuildBridge marks what it can’t confirm as Suggested, or flags it as a gap. A state or breakpoint it didn’t see is never shown as if it were in your design.',
  },
  {
    question: 'How many handoffs can I analyze?',
    answer:
      'A free account includes 5 analyses each month and 3 active handoffs at a time. Running analysis again on a handoff that hasn’t changed doesn’t use one.',
  },
  {
    question: 'Can a developer edit anything on the shared link?',
    answer:
      'They can’t change any values. They can flag something that’s unclear and mark values as implemented, and you see both on your side.',
  },
  {
    question: 'What if I disagree with a finding?',
    answer:
      'Reject it, or modify it to the right value. If a later analysis disagrees with your decision, the change comes back to you to review. It’s never applied on its own.',
  },
  {
    question: 'Can I revoke a shared link?',
    answer: 'Yes. Revoke it any time from the handoff page and it stops working straight away.',
  },
];

/**
 * "Common questions" — redesign `01 — Home` → FAQ (the quiet version):
 * every answer open, numbered, no accordion to click through.
 */
export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20">
      <div className={cn(MARKETING_CONTAINER, 'grid grid-cols-1 gap-12 py-20 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-24')}>
        <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">Questions</span>
          <h2 className="m-0 text-[32px] font-semibold leading-10 tracking-[-1px] text-[--color-text-primary] sm:text-[36px] sm:leading-[44px]">
            Common questions
          </h2>
          <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
            The ones designers and developers ask before their first handoff.
          </p>
          <div className="flex flex-col items-start gap-3 pt-6">
            <span className="text-[14px] leading-5 text-[--color-text-secondary]">Rather see it than read about it?</span>
            <Link href="/example" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
              See an example handoff
            </Link>
          </div>
        </div>

        <ol className="m-0 flex list-none flex-col border-t border-[--color-text-primary] p-0">
          {FAQ_ITEMS.map((item, index) => (
            <li key={item.question} className="grid grid-cols-[40px_minmax(0,1fr)] gap-2 border-b border-[--color-border] py-8 last:border-b-0 sm:grid-cols-[56px_minmax(0,1fr)]">
              <span aria-hidden="true" className="pt-1 font-mono text-[13px] leading-[18px] text-[--color-primary]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex max-w-[560px] flex-col gap-3">
                <h3 className="m-0 text-[20px] font-semibold leading-7 text-[--color-text-primary]">{item.question}</h3>
                <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">{item.answer}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
