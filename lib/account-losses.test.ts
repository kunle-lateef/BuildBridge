import { describe, expect, it } from 'vitest';

import { describeAccountLosses } from './account-losses';

const nothing = { activeHandoffs: 0, archivedHandoffs: 0, hasExample: false, activeShareLinks: 0 };

describe('describeAccountLosses', () => {
  it('names the example apart from the user’s own handoffs', () => {
    expect(describeAccountLosses({ ...nothing, activeHandoffs: 4, hasExample: true, activeShareLinks: 3 })).toEqual([
      '4 active handoffs, plus the example',
      '3 active share links',
    ]);
    expect(describeAccountLosses({ ...nothing, activeHandoffs: 4, archivedHandoffs: 2, hasExample: true })).toEqual([
      '4 active and 2 archived handoffs, plus the example',
    ]);
    expect(describeAccountLosses({ ...nothing, hasExample: true })).toEqual(['The example handoff']);
  });

  it('leaves the example out when there isn’t one', () => {
    expect(describeAccountLosses({ ...nothing, activeHandoffs: 1 })).toEqual(['1 active handoff']);
    expect(describeAccountLosses({ ...nothing, archivedHandoffs: 2, activeShareLinks: 1 })).toEqual([
      '2 archived handoffs',
      '1 active share link',
    ]);
    expect(describeAccountLosses(nothing)).toEqual([]);
  });
});
