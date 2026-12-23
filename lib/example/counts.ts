import { EXAMPLE } from '@/lib/example/fixture';
import { computeReviewCounts } from '@/lib/review-counts';

const reviewable = (finding: { confirmed?: boolean }) => ({
  reviewStatus: finding.confirmed ? ('Confirmed' as const) : ('Unreviewed' as const),
});

/**
 * The example's review counts, from the same function the Review page uses,
 * so the "Get started" card can't disagree with what it opens.
 */
export const exampleReviewCounts = computeReviewCounts({
  components: EXAMPLE.components.map((component) => ({
    ...reviewable(component),
    specifications: component.specifications.map(reviewable),
    states: component.states.map(reviewable),
  })),
  responsiveRules: EXAMPLE.responsiveRules.map(reviewable),
  issues: EXAMPLE.gaps.map(() => ({ status: 'Open' })),
});
