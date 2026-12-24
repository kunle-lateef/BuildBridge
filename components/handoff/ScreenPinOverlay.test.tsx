import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ScreenPinOverlay } from './ScreenPinOverlay';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

describe('ScreenPinOverlay', () => {
  it('loads the original image with no srcset, so naturalWidth is the pixel size the pins use', () => {
    const imageUrl = 'https://storage.example.com/screen.png?signature=abc';
    const html = renderToStaticMarkup(createElement(ScreenPinOverlay, { screenId: 's1', name: 'Checkout', imageUrl, pins: [] }));

    expect(html).toContain(`src="${imageUrl}"`);
    expect(html).not.toMatch(/srcset/i);
  });
});
