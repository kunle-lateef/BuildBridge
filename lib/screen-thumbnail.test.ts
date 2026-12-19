import { describe, expect, it } from 'vitest';

import { formatFileSize, readScreenSize, thumbnailWidth } from './screen-thumbnail';

describe('formatFileSize', () => {
  it('shows whole KB under 1MB', () => {
    expect(formatFileSize(19_450)).toBe('19KB');
    expect(formatFileSize(186_611)).toBe('182KB');
  });

  it('never shows 0KB for a tiny file', () => {
    expect(formatFileSize(300)).toBe('1KB');
  });

  it('keeps one decimal from 1MB', () => {
    expect(formatFileSize(1_540_056)).toBe('1.5MB');
    expect(formatFileSize(1024 * 1024)).toBe('1.0MB');
  });

  it('returns null when no size was recorded', () => {
    expect(formatFileSize(0)).toBeNull();
    expect(formatFileSize(Number.NaN)).toBeNull();
  });
});

describe('readScreenSize', () => {
  it('reads the stored width and height', () => {
    expect(readScreenSize({ width: 390, height: 844 })).toEqual({ width: 390, height: 844 });
  });

  it('returns null for missing or empty dimensions', () => {
    expect(readScreenSize(null)).toBeNull();
    expect(readScreenSize({ width: null, height: null })).toBeNull();
    expect(readScreenSize({ width: 0, height: 844 })).toBeNull();
  });
});

describe('thumbnailWidth', () => {
  it('follows the screen shape within the bounds', () => {
    expect(thumbnailWidth({ width: 1440, height: 1024 }, 40, 20, 64)).toBe(56);
    expect(thumbnailWidth({ width: 390, height: 844 }, 120, 56, 200)).toBe(56);
  });

  it('clamps very tall and very wide screens', () => {
    expect(thumbnailWidth({ width: 390, height: 844 }, 40, 20, 64)).toBe(20);
    expect(thumbnailWidth({ width: 3024, height: 1000 }, 40, 20, 64)).toBe(64);
  });

  it('returns null when the shape is unknown', () => {
    expect(thumbnailWidth(null, 40, 20, 64)).toBeNull();
  });
});
