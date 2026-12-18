import type { ActivityEvent } from '@/lib/activity';

/** A run of back-to-back activity events of the same kind on the same handoff. */
export type ActivityGroup = {
  /** The newest event in the run; its time and handoff are shown. */
  latest: ActivityEvent;
  count: number;
};

function groupKey(event: ActivityEvent): string {
  switch (event.kind) {
    case 'AnalysisFinished':
      return `${event.kind}:${event.handoffId}:${event.status}`;
    case 'DecisionRecorded':
      return `${event.kind}:${event.handoffId}:${event.action}`;
    case 'DeveloperFlagReceived':
      return `${event.kind}:${event.handoffId}:${event.flagKind}`;
  }
}

/**
 * Collapses consecutive events (newest first) of the same kind on the same
 * handoff, so seven rejections in a row read as one "Rejected 7 findings"
 * row instead of seven identical rows. Only neighbours are merged, so the
 * feed keeps its order, and the counts always add up to the events given.
 */
export function groupActivity(events: ActivityEvent[]): ActivityGroup[] {
  const groups: ActivityGroup[] = [];
  let lastKey: string | null = null;
  for (const event of events) {
    const key = groupKey(event);
    const previous = groups[groups.length - 1];
    if (previous && key === lastKey) {
      previous.count += 1;
    } else {
      groups.push({ latest: event, count: 1 });
    }
    lastKey = key;
  }
  return groups;
}

const RUN_STATUS_LABEL: Record<string, [one: string, many: string]> = {
  Completed: ['Analysis completed', 'analyses completed'],
  PartiallyCompleted: ['Analysis partially completed', 'analyses partially completed'],
  Failed: ['Analysis failed', 'analyses failed'],
  Queued: ['Analysis queued', 'analyses queued'],
  Processing: ['Analysis running', 'analyses running'],
};

const DECISION_ACTION_LABEL: Record<string, [one: string, verb: string]> = {
  Confirm: ['Confirmed a finding', 'Confirmed'],
  Modify: ['Modified a finding', 'Modified'],
  Reject: ['Rejected a finding', 'Rejected'],
  Override: ['Overrode a finding', 'Overrode'],
};

/** What a group did, without the handoff name: "Rejected 7 findings", "Confirmed a finding". */
export function describeActivityGroup({ latest, count }: ActivityGroup): string {
  switch (latest.kind) {
    case 'AnalysisFinished': {
      const label = RUN_STATUS_LABEL[latest.status];
      if (!label) return count === 1 ? 'Analysis updated' : `${count} analyses updated`;
      return count === 1 ? label[0] : `${count} ${label[1]}`;
    }
    case 'DecisionRecorded': {
      const label = DECISION_ACTION_LABEL[latest.action];
      if (!label) return count === 1 ? 'Recorded a decision' : `Recorded ${count} decisions`;
      return count === 1 ? label[0] : `${label[1]} ${count} findings`;
    }
    case 'DeveloperFlagReceived':
      if (latest.flagKind === 'Mismatch') {
        return count === 1 ? 'A developer flagged a mismatch' : `Developers flagged ${count} mismatches`;
      }
      return count === 1 ? 'A developer asked a question' : `Developers asked ${count} questions`;
  }
}
