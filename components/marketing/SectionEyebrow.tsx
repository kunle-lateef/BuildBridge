import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * The small uppercase label above every marketing section heading (P1:
 * one label on every section, home and pricing). `onDark` is for sections
 * on the navy surface.
 */
export function SectionEyebrow({ children, onDark = false, className }: { children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'text-[12px] font-semibold uppercase leading-4 tracking-[1.5px]',
        onDark ? 'text-white/60' : 'text-[--color-primary]',
        className,
      )}
    >
      {children}
    </span>
  );
}
