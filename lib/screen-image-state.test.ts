import { describe, expect, it } from 'vitest';

import { initialScreenImageState, screenImageReducer, screenNameForMessage, type ScreenImageState } from './screen-image-state';

const start = initialScreenImageState('https://storage/a?sig=1');

describe('screenImageReducer', () => {
  it('refreshes once on the first failure', () => {
    expect(screenImageReducer(start, { type: 'error' })).toEqual({ ...start, status: 'refreshing', autoRefreshed: true });
  });

  it('tries the fresh link when one arrives', () => {
    const refreshing = screenImageReducer(start, { type: 'error' });
    const next = screenImageReducer(refreshing, { type: 'src', src: 'https://storage/a?sig=2' });
    expect(next).toEqual({ src: 'https://storage/a?sig=2', status: 'ok', autoRefreshed: true });
  });

  it('shows the fallback when the fresh link fails too, instead of refreshing again', () => {
    let state = screenImageReducer(start, { type: 'error' });
    state = screenImageReducer(state, { type: 'src', src: 'https://storage/a?sig=2' });
    expect(screenImageReducer(state, { type: 'error' }).status).toBe('failed');
  });

  it('shows the fallback when a refresh brings no new link', () => {
    const refreshing = screenImageReducer(start, { type: 'error' });
    expect(screenImageReducer(refreshing, { type: 'src', src: start.src })).toBe(refreshing);
    expect(screenImageReducer(refreshing, { type: 'timeout' }).status).toBe('failed');
  });

  it('refreshes again on Try again, and only from the fallback', () => {
    const failed: ScreenImageState = { ...start, status: 'failed', autoRefreshed: true };
    expect(screenImageReducer(failed, { type: 'retry' }).status).toBe('refreshing');
    expect(screenImageReducer(start, { type: 'retry' })).toBe(start);
  });

  it('ignores a timeout once the image loads a fresh link', () => {
    let state = screenImageReducer(start, { type: 'error' });
    state = screenImageReducer(state, { type: 'src', src: 'https://storage/a?sig=2' });
    expect(screenImageReducer(state, { type: 'timeout' })).toBe(state);
  });

  it('ignores repeated errors while a refresh is under way', () => {
    const refreshing = screenImageReducer(start, { type: 'error' });
    expect(screenImageReducer(refreshing, { type: 'error' })).toBe(refreshing);
  });
});

describe('screenNameForMessage', () => {
  it('drops a trailing image extension', () => {
    expect(screenNameForMessage('Cover V2 · Navy hero phone.png')).toBe('Cover V2 · Navy hero phone');
    expect(screenNameForMessage('Checkout.JPEG')).toBe('Checkout');
  });

  it('keeps names without one, and a name that is only an extension', () => {
    expect(screenNameForMessage('Checkout')).toBe('Checkout');
    expect(screenNameForMessage('v1.2 pricing')).toBe('v1.2 pricing');
    expect(screenNameForMessage('.png')).toBe('.png');
  });
});
