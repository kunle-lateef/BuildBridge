import { describe, expect, it } from 'vitest';

import type { ActivityEvent } from './activity';
import { describeActivityGroup, groupActivity } from './activity-groups';

let n = 0;
const at = (hoursAgo: number) => new Date(Date.UTC(2026, 11, 17, 12) - hoursAgo * 3_600_000);
const decision = (action: 'Confirm' | 'Reject', handoffId = 'h1', hoursAgo = 0): ActivityEvent => ({
  kind: 'DecisionRecorded', id: `d${n++}`, handoffId, handoffName: handoffId, action, at: at(hoursAgo),
});

describe('groupActivity', () => {
  it('collapses back-to-back events of the same kind on the same handoff', () => {
    const events = [
      ...[1, 2, 3].map((h) => decision('Reject', 'h1', h)),
      decision('Confirm', 'h1', 4),
      decision('Confirm', 'h1', 5),
    ];
    const groups = groupActivity(events);
    expect(groups.map((g) => [describeActivityGroup(g), g.latest.at])).toEqual([
      ['Rejected 3 findings', at(1)],
      ['Confirmed 2 findings', at(4)],
    ]);
  });

  it('keeps order and never merges across another event or another handoff', () => {
    const events = [decision('Reject', 'h1'), decision('Reject', 'h2'), decision('Confirm', 'h1'), decision('Reject', 'h1')];
    const groups = groupActivity(events);
    expect(groups.map((g) => g.count)).toEqual([1, 1, 1, 1]);
    expect(groups.reduce((sum, g) => sum + g.count, 0)).toBe(events.length);
  });

  it('reads a single event as before', () => {
    expect(groupActivity([decision('Confirm')]).map(describeActivityGroup)).toEqual(['Confirmed a finding']);
  });

  it('pluralises analyses and developer flags', () => {
    const run = (status: 'Completed'): ActivityEvent => ({ kind: 'AnalysisFinished', id: `r${n++}`, handoffId: 'h1', handoffName: 'h1', status, at: at(0) });
    const flag = (flagKind: 'Mismatch' | 'Question'): ActivityEvent => ({ kind: 'DeveloperFlagReceived', id: `f${n++}`, handoffId: 'h1', handoffName: 'h1', flagKind, at: at(0) });
    expect(groupActivity([run('Completed'), run('Completed')]).map(describeActivityGroup)).toEqual(['2 analyses completed']);
    expect(groupActivity([flag('Mismatch'), flag('Mismatch'), flag('Question')]).map(describeActivityGroup)).toEqual([
      'Developers flagged 2 mismatches',
      'A developer asked a question',
    ]);
  });
});
