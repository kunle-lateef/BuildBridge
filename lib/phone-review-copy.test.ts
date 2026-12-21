import { describe, expect, it } from 'vitest';

import { computerReviewCopy } from './phone-review-copy';

describe('computerReviewCopy', () => {
  it('returns nothing when neither values nor responsive rules are left', () => {
    expect(computerReviewCopy(0, 0, false)).toBeNull();
    expect(computerReviewCopy(0, 0, true)).toBeNull();
  });

  it('counts values and responsive rules together, and names both', () => {
    expect(computerReviewCopy(69, 4, false)).toEqual({
      title: '73 to review on a computer',
      body: '69 values and 4 responsive rules. Confirming them is easier with the screen beside you.',
    });
  });

  it('names only the kind that is left', () => {
    expect(computerReviewCopy(69, 0, false)).toEqual({
      title: '69 values to review on a computer',
      body: 'Confirming values is easier with the screen beside you.',
    });
    expect(computerReviewCopy(0, 4, false)).toEqual({
      title: '4 responsive rules to review on a computer',
      body: 'Confirming responsive rules is easier with the screen beside you.',
    });
  });

  it('uses singular nouns for one', () => {
    expect(computerReviewCopy(1, 1, false)?.body).toBe(
      '1 value and 1 responsive rule. Confirming them is easier with the screen beside you.',
    );
    expect(computerReviewCopy(0, 1, false)?.title).toBe('1 responsive rule to review on a computer');
  });

  it('keeps the share-link reminder once the phone run-through is done', () => {
    expect(computerReviewCopy(69, 4, true)).toEqual({
      title: '73 still to review',
      body: '69 values and 4 responsive rules. They stay marked as not decided on the share link until you confirm them.',
    });
    expect(computerReviewCopy(26, 0, true)).toEqual({
      title: '26 values still to review',
      body: 'They stay marked as not decided on the share link until you confirm them.',
    });
  });
});
