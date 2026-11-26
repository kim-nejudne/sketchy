// F97: `/dev/sketch` became `/dev/craft`, a dev-only page of the Craft table primitives.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { prerenderToNodeStream } from 'react-dom/static';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App.js';
import { MemoryRouter } from '../lib/router.js';
import DevCraft from './DevCraft.js';
import { anyOf, SKETCH_BUTTON, SPIRAL_RINGS } from '../retiredSketch.js';

// Built from pieces, so the F97 `grep` over client/src/pages finds no match in this file.
const SKETCH_LOOK = new RegExp(
  [
    'paper-' + 'dots',
    'paper-' + 'ruled',
    'sketch-' + 'border',
    'wob' + 'bly',
    'index-' + 'card',
  ].join('|'),
);
const INK_SHADOW = new RegExp('_0_var' + '\\(--color-ink\\)');

/** Every chunk loaded, lazy routes included (a static render stops at the Suspense fallback). */
async function renderRoute(path: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  let html = '';
  for await (const chunk of prelude) html += String(chunk);
  return html;
}

describe('/dev/craft', () => {
  it('is the route in development, and /dev/sketch is gone', async () => {
    expect(await renderRoute('/dev/craft')).toContain('aria-label="Craft table"');
    expect(await renderRoute('/dev/sketch')).not.toContain('aria-label="Craft table"');
  });

  it('shows the Craft primitives: torn sheets, card buttons, stickers, kraft tape', () => {
    const html = renderToStaticMarkup(<DevCraft />);
    expect(html).toContain('data-craft-sheet="grain"');
    expect(html).toContain('data-craft-sheet="lined"');
    expect(html).toContain('card-stock-primary');
    expect(html).toContain('card-stock-armed');
    expect(html).toContain('kraft-tape');
  });

  it('shows no Sketchbook primitive', () => {
    const html = renderToStaticMarkup(<DevCraft />);
    expect(html).not.toMatch(SKETCH_LOOK);
    expect(html).not.toMatch(INK_SHADOW);
    const src = readFileSync(new URL('./DevCraft.tsx', import.meta.url), 'utf8');
    expect(src).not.toMatch(
      anyOf(SPIRAL_RINGS, SKETCH_BUTTON, 'sketch\\/Tape', 'sketch\\/Paper', '\\bStamp\\b'),
    );
  });
});
