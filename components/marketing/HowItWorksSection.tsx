import { MARKETING_CONTAINER } from '@/components/marketing/container';
import { HowItWorksStepper } from '@/components/marketing/HowItWorksStepper';
import { cn } from '@/lib/cn';

/**
 * "How a handoff comes together" — redesign `01 — Home` → How it works
 * (skills pass): six step tabs over one stage built on the public example's
 * real Checkout screen. Opens on step 03, where the gaps are.
 */
export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20">
      <div className={cn(MARKETING_CONTAINER, 'flex flex-col gap-12 pb-20 pt-20')}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,640px)_400px] lg:items-end lg:justify-between lg:gap-16">
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-semibold uppercase leading-4 tracking-[1.5px] text-[--color-primary]">How it works</span>
            <h2 className="m-0 text-[32px] font-semibold leading-10 tracking-[-1px] text-[--color-text-primary] sm:text-[48px] sm:leading-[56px]">
              How a handoff comes together
            </h2>
          </div>
          <p className="m-0 text-[16px] leading-6 text-[--color-text-body]">
            BuildBridge reads your screens and lists what it finds. Every decision stays with you.
          </p>
        </div>
        <HowItWorksStepper />
      </div>
    </section>
  );
}
