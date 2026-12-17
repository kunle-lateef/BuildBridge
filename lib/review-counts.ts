import type { ReviewStatus } from '@/lib/types';

type Reviewable = { reviewStatus: ReviewStatus };
type Gap = { status: string };

export interface ReviewCountsInput {
  components: (Reviewable & { specifications: Reviewable[]; states: Reviewable[] })[];
  responsiveRules: Reviewable[];
  issues: Gap[];
}

export interface ReviewCounts {
  /** What the Review tab lists (findings panel, navigator, guided review): open gaps plus unreviewed component values. */
  toReview: number;
  /** The Review tab's "Reviewed" view: answered or dismissed gaps plus reviewed component values. */
  reviewed: number;
  /** Unreviewed component values alone, without gaps (the phone's "values to review" link). */
  valuesToReview: number;
  /** Unreviewed responsive rules, reviewed on the Responsive tab. */
  responsiveToReview: number;
  /** Everything reviewable, for the overall "9 of 89 reviewed" line. */
  overall: { reviewed: number; total: number };
}

export const isOpenGap = (gap: Gap) => gap.status === 'Open' || gap.status === 'InReview';

/**
 * The one place review counts come from, so the Review tab, the findings
 * panel, the navigator, guided review, the Responsive tab and the header
 * can never disagree. Review tab counts cover gaps and component values;
 * responsive rules are counted on their own tab. toReview plus
 * responsiveToReview always equals overall.total minus overall.reviewed.
 */
export function computeReviewCounts({ components, responsiveRules, issues }: ReviewCountsInput): ReviewCounts {
  const values = components.flatMap((component) => [component, ...component.specifications, ...component.states]);
  const isUnreviewed = (finding: Reviewable) => finding.reviewStatus === 'Unreviewed';

  const valuesToReview = values.filter(isUnreviewed).length;
  const openGaps = issues.filter(isOpenGap).length;
  const responsiveToReview = responsiveRules.filter(isUnreviewed).length;
  const total = values.length + issues.length + responsiveRules.length;
  const toReview = valuesToReview + openGaps;

  return {
    toReview,
    reviewed: values.length - valuesToReview + (issues.length - openGaps),
    valuesToReview,
    responsiveToReview,
    overall: { reviewed: total - toReview - responsiveToReview, total },
  };
}
