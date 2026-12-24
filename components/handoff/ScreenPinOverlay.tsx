'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

import { useScreenPinRequestFor } from '@/components/handoff/ScreenPinProvider';
import { useContainedImageRect } from '@/components/handoff/useContainedImageRect';
import { Card } from '@/components/ui/Card';
import { ProvenanceBadge } from '@/components/ui/ProvenanceBadge';
import { ScreenImageFailed, ScreenImageReloading } from '@/components/ui/ScreenImageFailed';
import { useScreenImage } from '@/components/ui/useScreenImage';
import { cn } from '@/lib/cn';
import { regionToPinPercent } from '@/lib/geometry';
import type { ScreenPin } from '@/lib/screenPins';
import type { ProvenanceType } from '@/lib/types';

type ScreenPinOverlayProps = {
  screenId: string;
  name: string;
  imageUrl: string;
  pins: ScreenPin[];
  /** Guided review: spotlight this pin and dim the rest to 30%, with no floating card. */
  focusKey?: string | null;
};

// The same tokens ProvenanceBadge composes (design-system.md's Color
// semantics table) — reused here, never invented, because a circular
// numbered map pin can't literally BE a ProvenanceBadge pill. This is the
// one exception to "always compose ProvenanceBadge" component-builder/
// SKILL.md calls for: the real ProvenanceBadge still renders for every
// nested finding inside the pin's panel below, so provenance is never
// communicated by this dot's color alone.
const PROVENANCE_VAR: Record<ProvenanceType, string> = {
  Detected: '--color-detected',
  Inferred: '--color-inferred',
  Suggested: '--color-ai-suggested',
};

const PROVENANCE_ARIA: Record<ProvenanceType, string> = {
  Detected: 'Detected directly from the design',
  Inferred: 'Inferred from visual evidence, not certain',
  Suggested: 'AI suggestion, not a confirmed observation',
};

/**
 * The Modal's `object-contain` image body, with one numbered pin per
 * ScreenPin overlaid at its region's position. Deliberately not used for the
 * small grid thumbnail — that tile crops with `object-cover`, so accurate
 * pin placement isn't achievable there for any screen whose aspect ratio
 * isn't the tile's fixed 16:9.
 */
export function ScreenPinOverlay({ screenId, name, imageUrl, pins, focusKey }: ScreenPinOverlayProps) {
  const { containerRef, handleImageLoad, containedRect, naturalSize } = useContainedImageRect();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [clickedKey, setClickedKey] = useState<string | null>(null);
  const request = useScreenPinRequestFor(screenId);
  const image = useScreenImage(imageUrl);

  useEffect(() => {
    if (request) {
      setClickedKey(request.highlightedKey);
    }
    // Only re-run when a *new* request for this screen arrives, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.requestId]);

  const activeKey = focusKey !== undefined ? focusKey : (hoveredKey ?? clickedKey);
  const isFocusMode = focusKey !== undefined;

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {image.status === 'ok' && (
        <Image
          ref={image.imgRef}
          src={imageUrl}
          alt={`${name} screen, full size`}
          fill
          // Pins are measured against the file's own pixels. With a srcset the
          // browser reports naturalWidth divided by the chosen density, which
          // pushes every pin off its component.
          unoptimized
          className="object-contain"
          onLoad={handleImageLoad}
          onError={image.onError}
        />
      )}
      {image.status === 'refreshing' && <ScreenImageReloading className="absolute inset-0" />}
      {image.status === 'failed' && (
        <ScreenImageFailed
          screenName={name}
          // Pins are this screen's findings; with none there is nothing listed to point to.
          hint={pins.length > 0 ? 'Its findings are still listed with the others.' : undefined}
          onRetry={image.retry}
          className="absolute inset-0"
        />
      )}

      {image.status === 'ok' && containedRect && naturalSize && pins.length > 0 && (
        <div className="absolute inset-0">
          {pins.map((pin) => {
            const { leftPercent, topPercent } = regionToPinPercent({
              region: pin.region,
              naturalWidth: naturalSize.width,
              naturalHeight: naturalSize.height,
              containedRect,
            });
            const isActive = activeKey === pin.key;
            const dash = pin.provenance === 'Inferred' ? 'dashed' : pin.provenance === 'Suggested' ? 'dotted' : 'solid';
            const colorVar = `var(${PROVENANCE_VAR[pin.provenance]})`;
            const panelOnLeft = leftPercent > 50;

            return (
              <div
                key={pin.key}
                className={cn('absolute transition-opacity', isFocusMode && !isActive && 'opacity-30')}
                style={{ left: `${leftPercent}%`, top: `${topPercent}%`, transform: 'translate(-50%, -50%)' }}
              >
                <button
                  type="button"
                  aria-label={`${pin.findings[0]?.label ?? 'Component'} — ${PROVENANCE_ARIA[pin.provenance]}, ${pin.findings.length} finding${pin.findings.length === 1 ? '' : 's'}`}
                  onMouseEnter={() => setHoveredKey(pin.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(pin.key)}
                  onBlur={() => setHoveredKey(null)}
                  onClick={() => setClickedKey((prev) => (prev === pin.key ? null : pin.key))}
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white text-[12px] font-medium leading-4 transition-transform',
                    isActive ? 'scale-125 shadow-[0_0_0_3px_rgba(43,72,200,0.25)]' : 'hover:scale-110',
                  )}
                  // Figma pins: white, outlined in the provenance colour, solid /
                  // dashed / dotted by certainty.
                  style={{ borderColor: colorVar, borderStyle: dash, color: colorVar }}
                >
                  {pin.number}
                </button>

                {isActive && !isFocusMode && (
                  <Card
                    floating
                    className={cn(
                      'absolute top-1/2 z-10 flex w-64 -translate-y-1/2 flex-col gap-2 p-3',
                      panelOnLeft ? 'right-full mr-3' : 'left-full ml-3',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[--color-text-primary]">{pin.findings[0]?.label}</span>
                      <ProvenanceBadge provenance={pin.provenance} />
                    </div>
                    {pin.findings.length > 1 && (
                      <div className="flex flex-col gap-2">
                        {pin.findings.slice(1).map((finding) => (
                          <div key={`${finding.findingType}-${finding.findingId}`} className="flex items-center gap-2">
                            <ProvenanceBadge provenance={finding.provenance} />
                            <span className="text-[--color-text-secondary]">{finding.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
