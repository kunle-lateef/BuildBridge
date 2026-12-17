import { describe, expect, it } from 'vitest';

import { computeReviewCounts } from './review-counts';

const value = (reviewStatus: 'Unreviewed' | 'Confirmed' | 'Modified' | 'Rejected') => ({ reviewStatus });

describe('computeReviewCounts', () => {
  const input = {
    components: [
      {
        ...value('Confirmed'),
        specifications: [value('Unreviewed'), value('Rejected')],
        states: [value('Unreviewed')],
      },
      { ...value('Unreviewed'), specifications: [value('Modified')], states: [] },
    ],
    responsiveRules: [value('Unreviewed'), value('Unreviewed'), value('Confirmed')],
    issues: [{ status: 'Open' }, { status: 'InReview' }, { status: 'Resolved' }, { status: 'Dismissed' }],
  };

  it('counts the Review tab as open gaps plus unreviewed component values, without responsive rules', () => {
    const counts = computeReviewCounts(input);
    expect(counts.valuesToReview).toBe(3);
    expect(counts.toReview).toBe(5);
    expect(counts.reviewed).toBe(5);
  });

  it('counts responsive rules on their own', () => {
    expect(computeReviewCounts(input).responsiveToReview).toBe(2);
  });

  it('keeps the overall line consistent with the per-tab counts', () => {
    const counts = computeReviewCounts(input);
    expect(counts.overall.total).toBe(13);
    expect(counts.overall.total - counts.overall.reviewed).toBe(counts.toReview + counts.responsiveToReview);
  });
});
