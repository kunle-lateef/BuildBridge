export type ScreenSize = { width: number; height: number };

/**
 * `Screen.dimensions` is `Json?`, written at upload as
 * `{ width, height }` from sharp (either can be null). Returns null unless
 * both are positive numbers.
 */
export function readScreenSize(value: unknown): ScreenSize | null {
  if (typeof value !== 'object' || value === null) return null;
  const { width, height } = value as Record<string, unknown>;
  if (typeof width !== 'number' || typeof height !== 'number' || width <= 0 || height <= 0) return null;
  return { width, height };
}

/**
 * Upload sizes as people read them: whole KB under 1MB ("19KB"), one
 * decimal from 1MB ("1.5MB"). Null when no size was recorded, so callers
 * leave it out rather than show "0KB".
 */
export function formatFileSize(bytes: number): string | null {
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  const MB = 1024 * 1024;
  if (bytes < MB) return `${Math.max(1, Math.round(bytes / 1024))}KB`;
  return `${(bytes / MB).toFixed(1)}MB`;
}

/**
 * Width of a thumbnail drawn at a fixed height in the screen's own shape,
 * kept between min and max. Past either bound the image is cropped from the
 * top (object-cover object-top), so a tall phone screen shows almost whole
 * instead of a strip of its top margin. Null when the shape is unknown.
 */
export function thumbnailWidth(size: ScreenSize | null | undefined, height: number, min: number, max: number): number | null {
  if (!size) return null;
  return Math.min(max, Math.max(min, Math.round((height * size.width) / size.height)));
}
