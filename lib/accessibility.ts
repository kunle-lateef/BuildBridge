import type { NewIssueFinding } from '@/lib/decisions';

const MIN_TOUCH_TARGET_PX = 44;

// Component.type is free text (architecture.md's stage-1 list is explicitly
// open-ended), not a controlled enum, so "is this interactive" is a keyword
// match rather than an exact one. Flagged for the developer to confirm or
// extend, matching the existing convention for undecided interpretive lists
// elsewhere in this codebase (e.g. lib/export/markdown.ts's state split).
const INTERACTIVE_TYPE_KEYWORDS = [
  'button',
  'input',
  'toggle',
  'checkbox',
  'radio',
  'switch',
  'link',
  'tab',
  'select',
  'dropdown',
  'icon-button',
];

function isInteractiveType(type: string): boolean {
  const normalized = type.toLowerCase();
  return INTERACTIVE_TYPE_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

type TouchTargetInput = {
  componentName: string;
  componentType: string;
  screenName: string;
  dimensions: { width: number; height: number } | null;
};

/**
 * Flags interactive components smaller than the 44×44px minimum WCAG
 * recommends for touch targets. Fully deterministic arithmetic over
 * ComponentInstance.dimensions, already persisted by stage 1 — no new
 * image analysis. `Detected` provenance since the measurement itself is
 * real, not guessed; confidence is 0.85 rather than 1.0 because
 * `dimensions` is in the uploaded image's raw pixels and nothing in the
 * schema records the export's scale factor (a 2x/3x retina export would
 * read as roughly double its actual CSS-pixel size) — see this file's
 * accompanying test for the exact case this affects.
 */
export function checkTouchTargets(components: TouchTargetInput[]): NewIssueFinding[] {
  const findings: NewIssueFinding[] = [];

  for (const component of components) {
    if (!isInteractiveType(component.componentType) || !component.dimensions) {
      continue;
    }

    const { width, height } = component.dimensions;

    if (width >= MIN_TOUCH_TARGET_PX && height >= MIN_TOUCH_TARGET_PX) {
      continue;
    }

    findings.push({
      title: `${component.componentName} is smaller than the minimum touch target size`,
      description: `${component.componentName} (${component.componentType}) on ${component.screenName} measures ${Math.round(width)}×${Math.round(height)}px — below the ${MIN_TOUCH_TARGET_PX}×${MIN_TOUCH_TARGET_PX}px minimum WCAG recommends for touch targets.`,
      severity: 'Medium',
      category: 'Accessibility',
      recommendation: `Increase the tappable area to at least ${MIN_TOUCH_TARGET_PX}×${MIN_TOUCH_TARGET_PX}px, either by resizing the element or adding padding around it.`,
      provenance: 'Detected',
      confidence: 0.85,
      screenName: component.screenName,
      componentName: component.componentName,
    });
  }

  return findings;
}
