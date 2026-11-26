// The Craft table primitives (F86, docs/design/CRAFT.md): markup only, since they are decoration;
// the look is checked by the /dev/craft playtest against the mockup (docs/design/craft.html).
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../Avatar.js';
import { CardButton, cardButtonClass } from './CardButton.js';
import { Highlight } from './Highlight.js';
import { KraftTape } from './KraftTape.js';
import { Sheet, TORN_ROW_PX } from './Sheet.js';
import { Sticker } from './Sticker.js';

const css = readFileSync(new URL('../../index.css', import.meta.url), 'utf8');
/** The body of `@utility <name> { … }` (up to the next top-level rule). */
const utility = (name: string) => css.slice(css.indexOf(`@utility ${name} {`)).split(/\n\}/)[0]!;

describe('Sheet', () => {
  it('is torn along its top, with the fringe 2 px proud under the paper, under the paper shadow', () => {
    const html = renderToStaticMarkup(<Sheet className="p-4">Hi</Sheet>);
    expect(html).toContain('data-sheet="grain"');
    expect(html).toContain('relative isolate text-ink p-4');
    expect(html).toMatch(/aria-hidden="true" class="[^"]*-z-10 paper-shadow/);
    const layers = html.match(/<i class="[^"]*"/g)!;
    expect(layers).toHaveLength(2);
    expect(layers[0]).toContain('torn-top');
    expect(layers[0]).toContain('-top-0.5');
    expect(layers[0]).toContain('bg-fringe [--torn:var(--tear-2)]');
    expect(layers[1]).toContain('torn-top');
    expect(layers[1]).toContain('rounded-b-lg paper-grain');
    expect(html).toMatch(/<\/div>Hi<\/div>$/);
  });

  it('can be lined paper', () => {
    const html = renderToStaticMarkup(<Sheet lined />);
    expect(html).toContain('data-sheet="lined"');
    expect(html).toContain('paper-lined');
    expect(html).not.toContain('paper-grain');
  });

  it('keeps the rings’ 30 px row for the desk above a phone’s sheet', () => {
    expect(TORN_ROW_PX).toBe(30);
  });

  // Lightning CSS adds the `-webkit-mask` iOS Safari 16.4 needs at build time.
  it('tears with a mask and grains with the SVG tiles', () => {
    expect(utility('torn-top')).toContain('mask:');
    expect(utility('torn-top')).toContain('var(--torn, var(--tear)) 0 0 / 120px 10px repeat-x');
    expect(utility('paper-grain')).toContain(
      'var(--paper-grain), var(--paper-fibre), var(--color-paper)',
    );
    expect(utility('paper-lined')).toContain('transparent 46px');
    expect(utility('paper-lined')).toContain('var(--color-rule) 33px 34px');
    for (const name of ['--paper-grain', '--paper-fibre', '--tear', '--tear-2']) {
      expect(css).toContain(`  ${name}: url("data:image/svg+xml,`);
    }
  });
});

describe('CardButton', () => {
  it('is pear card stock by default, a 48 px button with a pen focus ring', () => {
    const html = renderToStaticMarkup(<CardButton>Join</CardButton>);
    expect(html).toContain('type="button"');
    expect(html).toContain('data-variant="primary"');
    expect(html).toMatch(/class="card-stock /);
    expect(html).toContain('card-stock-primary');
    expect(html).toContain('min-h-12 min-w-12 text-[22px]');
    expect(html).toContain('focus-visible:outline-pen');
    expect(html).not.toContain('sketch-' + 'border');
    expect(html).not.toMatch(/_0_var\(--color-ink\)/);
  });

  it('has ghost and armed forms, and the three sizes of the sketch button', () => {
    expect(cardButtonClass('ghost')).not.toMatch(/card-stock-(primary|armed)/);
    expect(cardButtonClass('armed')).toContain('card-stock-armed');
    expect(cardButtonClass('primary', true)).toContain('min-h-[60px] w-full text-[28px]');
    expect(cardButtonClass('primary', 'tall')).toContain('min-h-16 w-full text-[28px]');
    const ghost = renderToStaticMarkup(
      <CardButton variant="ghost" full type="submit">
        Start
      </CardButton>,
    );
    expect(ghost).toContain('type="submit"');
    expect(ghost).toContain('w-full');
  });

  it('presses down: the edge flattens always, the card moves only under motion-safe', () => {
    const cls = cardButtonClass();
    expect(cls).toContain('not-disabled:active:[--stock-e:1px]');
    expect(cls).toContain('motion-safe:not-disabled:active:translate-y-[3px]');
    expect(cls).not.toMatch(/(?<!motion-safe:not-disabled:)active:translate/);
    expect(cls).toContain('transition-[translate,box-shadow]');
    expect(cls).not.toContain('transition-all');
  });

  it('draws the card stock: a 1.5 px outline and a 4 px edge below, pear and red forms', () => {
    expect(utility('card-stock')).toContain('--stock-e: 4px;');
    expect(utility('card-stock')).toContain(
      'inset 0 0 0 1.5px var(--stock-edge, var(--color-edge))',
    );
    expect(utility('card-stock')).toContain(
      '0 var(--stock-e) 0 0 var(--stock-edge, var(--color-edge))',
    );
    expect(utility('card-stock')).toContain('border-radius: var(--radius-stock);');
    expect(utility('card-stock-primary')).toContain('--stock-edge: var(--color-hl-deep);');
    expect(utility('card-stock-armed')).toContain('--stock: var(--color-red);');
    expect(utility('card-stock-armed')).toContain('color: var(--color-paper);');
  });
});

describe('KraftTape', () => {
  it('is hidden decoration, rotated by its place like the masking tape', () => {
    const corner = renderToStaticMarkup(<KraftTape place="tl" />);
    expect(corner).toContain('aria-hidden');
    expect(corner).toContain('kraft-tape');
    expect(corner).toContain('-rotate-[38deg]');
    expect(corner).toContain('w-[74px]');
    expect(renderToStaticMarkup(<KraftTape place="tr" />)).toContain('rotate-[38deg]');
    expect(renderToStaticMarkup(<KraftTape place="top" />)).toContain('-rotate-3');
    expect(renderToStaticMarkup(<KraftTape place="br" />)).toContain('-bottom-[9px]');
  });

  it('covers its whole strip when wide, and is opaque kraft with a torn edge', () => {
    const wide = renderToStaticMarkup(<KraftTape place="wide" />);
    expect(wide).toContain('inset-0');
    expect(wide).not.toMatch(/\b[wh]-\[/);
    expect(utility('kraft-tape')).toContain('var(--paper-fibre), var(--color-tape)');
    expect(utility('kraft-tape')).toContain('var(--tear) 0 0 / 30px 4px repeat-x');
  });
});

describe('Sticker', () => {
  it('is a tilted coral pill whose figures stay level', () => {
    const html = renderToStaticMarkup(<Sticker value="+270" caption="this turn" />);
    expect(html).toContain('data-sticker');
    expect(html).toContain('-rotate-4');
    expect(html).toContain('*:rotate-4');
    expect(html).toContain('var(--color-coral)');
    expect(html).toContain('text-ink');
    expect(html).toContain('shadow-card');
    expect(html).toContain('<span>+270</span>');
    expect(html).toContain(
      '<small class="mt-0.5 font-hand text-[15px] font-normal">this turn</small>',
    );
    expect(html).toContain('text-[30px]');
  });

  it('is bigger on the results, and leaves the caption out when there is none', () => {
    const html = renderToStaticMarkup(<Sticker value={42} big />);
    expect(html).toContain('text-[44px]');
    expect(html).not.toContain('<small');
  });
});

describe('Avatar', () => {
  it('draws the disc: round grained card, the colour as an inset ring, the card shadow', () => {
    const html = renderToStaticMarkup(
      <Avatar player={{ avatar: '🦊', color: '#5F7A12' }} size="64px" />,
    );
    expect(html).toContain('rounded-full');
    expect(html).toContain('var(--color-card)');
    expect(html).toContain('inset 0 0 0 calc(2px + 64px * 0.015) #5F7A12, var(--shadow-card)');
  });
});

describe('the Craft theme', () => {
  it('defines the shadows, radii and easing CRAFT.md names', () => {
    expect(css).toContain(
      '--shadow-card: 0 1px 2px rgb(38 29 24 / 0.08), 0 10px 22px -12px rgb(38 29 24 / 0.3);',
    );
    expect(css).toMatch(
      /--drop-shadow-paper: drop-shadow\(0 0 0\.6px rgb\(38 29 24 \/ 0\.32\)\)\s+drop-shadow\(1\.5px 2\.5px 1\.5px rgb\(38 29 24 \/ 0\.1\)\)\s+drop-shadow\(6px 14px 16px rgb\(38 29 24 \/ 0\.13\)\);/,
    );
    expect(utility('paper-shadow')).toContain('filter: var(--drop-shadow-paper);');
    expect(css).toContain('--radius-card: 18px;');
    expect(css).toContain('--radius-stock: 16px;');
    expect(css).toContain('--radius-input: 14px;');
  });

  it('adds the new colours', () => {
    for (const [name, hex] of Object.entries({
      card: '#fcfaf4',
      sugar: '#c6dfef',
      'pen-deep': '#0c3f68',
      coral: '#df695c',
      'hl-deep': '#a1790c',
      edge: '#9e805e',
      fringe: '#fdfcf7',
      mint: '#95deae',
      desk: '#b08a64',
      ink: '#261d18',
      pen: '#13619d',
      hl: '#f0d777',
      red: '#b63c2e',
    })) {
      expect(css).toContain(`--color-${name}: ${hex};`);
    }
  });

  // Built from pieces so a `grep` for the retired names doesn't find this file.
  it('retires the sketchbook: no spiral-wire colour, dot or ruled pattern, index card, hand-drawn border or uneven circle (F98)', () => {
    expect(css).not.toContain('--color-' + 'ring');
    for (const name of [
      'paper-' + 'dots',
      'paper-' + 'ruled',
      'index-' + 'card',
      'sketch-' + 'border',
      'wob' + 'bly',
    ]) {
      expect(css).not.toContain(`@utility ${name} `);
    }
  });

  it('names its keyframes plainly: no sk- left', () => {
    expect(css).not.toContain('sk-');
    for (const name of ['pop', 'bubble', 'float', 'move', 'grow', 'rise']) {
      expect(css).toContain(`@keyframes ${name} {`);
    }
  });

  it('Highlight keeps its words as plain text in the pear band', () => {
    expect(renderToStaticMarkup(<Highlight>Laugh.</Highlight>)).toBe(
      '<span class="highlight">Laugh.</span>',
    );
  });

  it('lays the pear band behind the x-height, tilted −1°', () => {
    expect(utility('highlight')).toContain('inset: 0.3em -0.16em 0.04em;');
    expect(utility('highlight')).toContain('color-mix(in srgb, var(--color-hl) 75%, transparent)');
    expect(utility('highlight')).toContain('rotate(-1deg)');
  });
});
