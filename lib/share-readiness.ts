import { computeReviewCounts, isOpenGap, type ReviewCountsInput } from '@/lib/review-counts';

interface ShareReadinessInput extends ReviewCountsInput {
  issues: { status: string; severity: string }[];
}

export interface ShareReadiness {
  isReady: boolean;
  /** A critical gap is open, so the status leads in the error color. */
  isCritical: boolean;
  status: string;
  /** The reviewed count, when an open critical gap takes the status itself. */
  detail: string | null;
}

/**
 * What the share view says beside the readiness percentage. It uses the
 * same counts and the same Ready rule as the designer's page
 * (components/review/ReviewHeader.tsx), so a developer never sees a
 * handoff described as further along than the designer does.
 */
export function describeShareReadiness(input: ShareReadinessInput): ShareReadiness {
  const { reviewed, total } = computeReviewCounts(input).overall;
  const criticalOpen = input.issues.filter((issue) => isOpenGap(issue) && issue.severity === 'Critical').length;
  const reviewedCount = `${reviewed} of ${total} ${total === 1 ? 'finding' : 'findings'} reviewed`;

  if (criticalOpen > 0) {
    return {
      isReady: false,
      isCritical: true,
      status: `Not ready · ${criticalOpen} critical ${criticalOpen === 1 ? 'gap' : 'gaps'} open`,
      detail: reviewedCount,
    };
  }
  if (reviewed < total) {
    return { isReady: false, isCritical: false, status: `Not ready · ${reviewedCount} by the designer`, detail: null };
  }
  const allReviewed = total === 1 ? '1 finding reviewed' : `all ${total} findings reviewed`;
  return { isReady: true, isCritical: false, status: total === 0 ? 'Ready' : `Ready · ${allReviewed}`, detail: null };
}
