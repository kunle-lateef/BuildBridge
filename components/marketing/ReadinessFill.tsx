'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/cn';

type Phase = 'full' | 'armed' | 'played';

/**
 * The example card's readiness bar. It renders full on the server, so with no
 * JavaScript, reduced motion, or a card that is already on screen at load,
 * nothing moves. Otherwise it waits off screen at 12% and fills once, over
 * 600ms, when the card is 60% in view. It never replays.
 */
export function ReadinessFill({ width, className }: { width: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>('full');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;

    setPhase('armed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase('played');
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(el.closest('figure') ?? el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      style={{ width }}
      className={cn(
        'block h-full origin-left rounded-full',
        phase === 'armed' && 'scale-x-[0.12]',
        phase === 'played' && 'scale-x-100 transition-transform duration-[600ms] ease-out',
        className,
      )}
    />
  );
}
