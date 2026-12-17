import type { FindingType } from '@/lib/types';

/**
 * The optional reasons a designer can give after rejecting a finding. Values
 * and gaps get different lists, because "wrong value" means nothing for a gap
 * and "already covered" means nothing for a value. Mirrors the RejectReason
 * enum in prisma/schema.prisma; the order is the 1 / 2 / 3 shortcut order.
 */
export const VALUE_REJECT_REASONS = ['WrongValue', 'NotInDesign', 'NotNeeded'] as const;
export const GAP_REJECT_REASONS = ['AlreadyCovered', 'NotNeededHere', 'AIMisread'] as const;
export const REJECT_REASONS = [...VALUE_REJECT_REASONS, ...GAP_REJECT_REASONS] as const;

export type RejectReason = (typeof REJECT_REASONS)[number];

export const REJECT_REASON_LABEL: Record<RejectReason, string> = {
  WrongValue: 'Wrong value',
  NotInDesign: 'Not in the design',
  NotNeeded: 'Not needed',
  AlreadyCovered: 'Already covered',
  NotNeededHere: 'Not needed here',
  AIMisread: 'AI misread the design',
};

export function reasonsFor(findingType: FindingType): readonly RejectReason[] {
  return findingType === 'HandoffIssue' ? GAP_REJECT_REASONS : VALUE_REJECT_REASONS;
}

/** True when the reason belongs to the list offered for this kind of finding. */
export function isReasonFor(findingType: FindingType, reason: RejectReason): boolean {
  return reasonsFor(findingType).includes(reason);
}
