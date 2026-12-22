'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';

import { useScreenImage } from '@/components/ui/useScreenImage';
import { cn } from '@/lib/cn';

/**
 * A small screen thumbnail (handoff grid, draft screen list, share view
 * strip). If it won't load after a refresh it becomes a plain box in the
 * same shape, with no text: the screen's name is already beside it.
 */
export function ScreenThumbnailImg({
  src,
  alt,
  className,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
}) {
  const { status, onError, imgRef } = useScreenImage(src);
  if (status !== 'ok') {
    return <span aria-hidden="true" className={cn('block', className)} style={style} />;
  }
  // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL, not optimisable
  return <img ref={imgRef} src={src} alt={alt} className={className} style={style} onError={onError} />;
}

/** The same for a `next/image` that fills its box; the box's own background shows instead. */
export function ScreenThumbnailFill({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className?: string }) {
  const { status, onError, imgRef } = useScreenImage(src);
  if (status !== 'ok') return null;
  return <Image ref={imgRef} src={src} alt={alt} fill sizes={sizes} className={className} onError={onError} />;
}
