'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { TOP_BAR_CRUMB_ID } from '@/components/dashboard/top-bar-slot';

/**
 * Renders a page's breadcrumb in the desktop top bar (Figma "Review — Desktop
 * 1440": breadcrumb left, Notifications right). The slot is hidden below
 * `lg`, where the page shows its own breadcrumb instead.
 */
export function TopBarCrumb({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setSlot(document.getElementById(TOP_BAR_CRUMB_ID));
  }, []);

  return slot ? createPortal(children, slot) : null;
}
