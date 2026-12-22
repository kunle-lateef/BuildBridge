// What a screen image shows when it fails to load (Figma `04 — Handoff`,
// "Note — Screen image fallback"). Screen images come from storage through
// signed links that stop working 15 minutes after the page loads (see
// lib/storage.ts), so an image that starts loading later can fail. The first
// failure refreshes the page's data once to get fresh links; a failure after
// that shows the fallback until the designer asks to try again.

export type ScreenImageStatus = 'ok' | 'refreshing' | 'failed';

export type ScreenImageState = {
  src: string;
  status: ScreenImageStatus;
  /** Whether this image already used its one automatic refresh. */
  autoRefreshed: boolean;
};

export type ScreenImageEvent =
  | { type: 'error' }
  | { type: 'src'; src: string }
  | { type: 'retry' }
  | { type: 'timeout' };

export function initialScreenImageState(src: string): ScreenImageState {
  return { src, status: 'ok', autoRefreshed: false };
}

export function screenImageReducer(state: ScreenImageState, event: ScreenImageEvent): ScreenImageState {
  switch (event.type) {
    case 'error':
      if (state.status !== 'ok') return state;
      return state.autoRefreshed ? { ...state, status: 'failed' } : { ...state, status: 'refreshing', autoRefreshed: true };
    case 'src':
      // A fresh link arrived: try it. The automatic refresh stays used, so a
      // link that fails again shows the fallback instead of refreshing forever.
      if (event.src === state.src) return state;
      return { ...state, src: event.src, status: 'ok' };
    case 'retry':
      return state.status === 'failed' ? { ...state, status: 'refreshing' } : state;
    case 'timeout':
      // The refresh brought no new link (or never finished).
      return state.status === 'refreshing' ? { ...state, status: 'failed' } : state;
  }
}

/**
 * The screen's name for the "Couldn't load" message: a screen named after
 * its upload keeps the file name, so drop a trailing image extension
 * ("Cover phone.png" reads "Cover phone").
 */
export function screenNameForMessage(name: string): string {
  const trimmed = name.replace(/\.(png|jpe?g|webp|gif)$/i, '').trim();
  return trimmed || name;
}
