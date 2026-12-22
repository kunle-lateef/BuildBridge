'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useReducer } from 'react';

import { initialScreenImageState, screenImageReducer, type ScreenImageStatus } from '@/lib/screen-image-state';

/** How long a refresh may take to bring a new link before the fallback shows. */
const REFRESH_WAIT_MS = 8000;

// Several images often fail together (every link on the page expires at
// once), so they share one refresh rather than each starting their own.
let lastRefreshAt = 0;

/**
 * Tracks one screen image's load state: the first failure refreshes the
 * page's data once for fresh signed links (client state such as the open
 * step or typed text survives a router refresh), and a failure after that
 * returns 'failed' so the caller can show its fallback.
 */
export function useScreenImage(src: string): {
  status: ScreenImageStatus;
  onError: () => void;
  /** Catches an image that failed before React attached `onError` (server-rendered pages). */
  imgRef: (img: HTMLImageElement | null) => void;
  retry: () => void;
} {
  const router = useRouter();
  const [state, dispatch] = useReducer(screenImageReducer, src, initialScreenImageState);

  useEffect(() => {
    dispatch({ type: 'src', src });
  }, [src]);

  useEffect(() => {
    if (state.status !== 'refreshing') return;
    if (Date.now() - lastRefreshAt > 2000) {
      lastRefreshAt = Date.now();
      router.refresh();
    }
    const timer = window.setTimeout(() => dispatch({ type: 'timeout' }), REFRESH_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [state.status, router]);

  const onError = useCallback(() => dispatch({ type: 'error' }), []);
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0) dispatch({ type: 'error' });
  }, []);
  const retry = useCallback(() => dispatch({ type: 'retry' }), []);

  return { status: state.status, onError, imgRef, retry };
}
