import { describe, expect, it } from 'vitest';

import { describeShareReadiness } from './share-readiness';

const component = (reviewStatus: 'Unreviewed' | 'Confirmed') => ({ reviewStatus, specifications: [], states: [] });

describe('describeShareReadiness', () => {
  it('is not ready while findings are unreviewed, even with no critical gap', () => {
    expect(
      describeShareReadiness({
        components: [component('Confirmed'), component('Unreviewed')],
        responsiveRules: [{ reviewStatus: 'Unreviewed' }],
        issues: [],
      }),
    ).toEqual({ isReady: false, isCritical: false, status: 'Not ready · 1 of 3 findings reviewed by the designer', detail: null });
  });

  it('counts an open non-critical gap as still to review', () => {
    const result = describeShareReadiness({
      components: [component('Confirmed')],
      responsiveRules: [],
      issues: [{ status: 'Open', severity: 'Low' }],
    });
    expect(result.isReady).toBe(false);
    expect(result.status).toBe('Not ready · 1 of 2 findings reviewed by the designer');
  });

  it('leads with open critical gaps, including ones in review', () => {
    expect(
      describeShareReadiness({
        components: [component('Confirmed')],
        responsiveRules: [],
        issues: [
          { status: 'Open', severity: 'Critical' },
          { status: 'InReview', severity: 'Critical' },
          { status: 'Resolved', severity: 'Critical' },
        ],
      }),
    ).toEqual({ isReady: false, isCritical: true, status: 'Not ready · 2 critical gaps open', detail: '2 of 4 findings reviewed' });
  });

  it('is ready only when everything is reviewed', () => {
    expect(
      describeShareReadiness({
        components: [component('Confirmed')],
        responsiveRules: [{ reviewStatus: 'Confirmed' }],
        issues: [{ status: 'Dismissed', severity: 'Critical' }],
      }),
    ).toEqual({ isReady: true, isCritical: false, status: 'Ready · all 3 findings reviewed', detail: null });
  });

  it('reads naturally with one finding or none', () => {
    expect(describeShareReadiness({ components: [component('Confirmed')], responsiveRules: [], issues: [] }).status).toBe(
      'Ready · 1 finding reviewed',
    );
    expect(describeShareReadiness({ components: [], responsiveRules: [], issues: [] }).status).toBe('Ready');
  });
});
