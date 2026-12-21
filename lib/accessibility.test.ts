import { describe, expect, it } from 'vitest';

import { checkTouchTargets } from './accessibility';

describe('checkTouchTargets', () => {
  it('flags an interactive component smaller than 44x44px', () => {
    const findings = checkTouchTargets([
      {
        componentName: 'Close icon button',
        componentType: 'icon-button',
        screenName: 'Checkout',
        dimensions: { width: 24, height: 24 },
      },
    ]);

    expect(findings).toHaveLength(1);
    expect(findings[0]?.category).toBe('Accessibility');
    expect(findings[0]?.provenance).toBe('Detected');
    expect(findings[0]?.description).toContain('24×24px');
  });

  it('does not flag an interactive component that meets the minimum', () => {
    const findings = checkTouchTargets([
      {
        componentName: 'Primary Button',
        componentType: 'button',
        screenName: 'Checkout',
        dimensions: { width: 120, height: 48 },
      },
    ]);

    expect(findings).toHaveLength(0);
  });

  it('does not flag a non-interactive component regardless of size', () => {
    const findings = checkTouchTargets([
      {
        componentName: 'Product thumbnail',
        componentType: 'card',
        screenName: 'Checkout',
        dimensions: { width: 20, height: 20 },
      },
    ]);

    expect(findings).toHaveLength(0);
  });

  it('skips a component with no persisted dimensions rather than guessing', () => {
    const findings = checkTouchTargets([
      {
        componentName: 'Submit Button',
        componentType: 'button',
        screenName: 'Checkout',
        dimensions: null,
      },
    ]);

    expect(findings).toHaveLength(0);
  });

  it('flags a component that is wide enough but too short (or vice versa) — both dimensions must clear the minimum', () => {
    const findings = checkTouchTargets([
      {
        componentName: 'Wide but short button',
        componentType: 'button',
        screenName: 'Checkout',
        dimensions: { width: 200, height: 30 },
      },
    ]);

    expect(findings).toHaveLength(1);
  });

  it('produces a deterministic title for the same input, so reconciliation across runs treats it as re-confirmation', () => {
    const input = [
      {
        componentName: 'Close icon button',
        componentType: 'icon-button',
        screenName: 'Checkout',
        dimensions: { width: 24, height: 24 },
      },
    ];

    const first = checkTouchTargets(input);
    const second = checkTouchTargets(input);

    expect(first[0]?.title).toBe(second[0]?.title);
  });
});
