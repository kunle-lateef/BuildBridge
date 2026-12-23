'use client';

import { useSearchParams } from 'next/navigation';
import { type ReactNode } from 'react';

import { cn } from '@/lib/cn';

type SettingsTab = {
  id: string;
  label: string;
  content: ReactNode;
};

type SettingsTabsProps = {
  tabs: SettingsTab[];
};

/**
 * Figma `06 — Settings` tabs: 14px labels, 24px apart, a primary underline on the active one.
 * The open tab lives in the address (`?tab=security`), so a refresh or a copied link keeps it;
 * the first tab is plain `/settings`, and unknown ids fall back to it.
 */
export function SettingsTabs({ tabs }: SettingsTabsProps) {
  const requestedId = useSearchParams().get('tab');
  const activeTab = tabs.find((tab) => tab.id === requestedId) ?? tabs[0];
  const activeId = activeTab?.id;

  function openTab(id: string) {
    // Replaces rather than pushes, so Back still leaves Settings in one press.
    window.history.replaceState(null, '', id === tabs[0]?.id ? '/settings' : `/settings?tab=${id}`);
  }

  return (
    <div className="flex flex-col">
      <div role="tablist" aria-label="Settings sections" className="flex gap-6 border-b border-[--color-border]">
        {tabs.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              id={`settings-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="settings-panel"
              onClick={() => openTab(tab.id)}
              className={cn(
                '-mb-px border-b-2 pb-3 text-[14px] leading-5',
                // Widens the tap area to 44px tall without moving the label or its underline.
                'relative after:absolute after:-inset-x-2 after:-bottom-0.5 after:-top-2.5',
                isActive
                  ? 'border-[--color-primary] font-medium text-[--color-text-primary]'
                  : 'border-transparent text-[--color-text-secondary] hover:text-[--color-text-primary]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div id="settings-panel" role="tabpanel" aria-labelledby={`settings-tab-${activeId}`} className="pt-6">
        {activeTab?.content}
      </div>
    </div>
  );
}

/**
 * One Settings row: what it is on the left, the controls on the right,
 * a rule underneath. Stacks on narrow screens.
 */
export function SettingsRow({ title, description, isDanger, children }: {
  title: string; description: string; isDanger?: boolean; children: ReactNode;
}) {
  return (
    <section className="grid max-w-[880px] grid-cols-1 gap-4 border-b border-[--color-border] py-8 md:grid-cols-[280px_minmax(0,1fr)] md:gap-12">
      <div className="flex flex-col gap-1">
        <h2 className={cn('m-0 text-[16px] font-medium leading-6', isDanger ? 'text-[--color-error]' : 'text-[--color-text-primary]')}>
          {title}
        </h2>
        <p className="m-0 text-[14px] leading-5 text-[--color-text-secondary]">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}
