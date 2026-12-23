import { describe, expect, it } from 'vitest';

import { exampleReviewCounts } from '@/lib/example/counts';

describe('exampleReviewCounts', () => {
  it('counts gaps as findings, as the Review page does', () => {
    expect(exampleReviewCounts.overall).toEqual({ reviewed: 12, total: 42 });
    expect(exampleReviewCounts.toReview + exampleReviewCounts.responsiveToReview).toBe(30);
  });
});
