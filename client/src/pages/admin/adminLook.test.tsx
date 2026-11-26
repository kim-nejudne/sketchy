// F97: `/admin`, `/dev/bots` and the debug overlay take the Craft tokens only: `paper` and `card`,
// card-stock inputs, card buttons and `soft` secondary text; no grain, torn edges or tape.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DebugReadout } from '../../components/screen/DebugOverlay.js';
import { AdminBody, AdminFrame } from './Admin.js';
import { Card, ErrorLine, Field } from './adminUi.js';
import { anyOf, SKETCH_BUTTON, SKETCH_BUTTON_CLASS, SPIRAL_RINGS } from '../../retiredSketch.js';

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

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');

const FILES = [
  './Admin.tsx',
  './adminUi.tsx',
  './Categories.tsx',
  './Generate.tsx',
  '../DevBots.tsx',
  '../../components/screen/DebugOverlay.tsx',
];

describe('the admin look', () => {
  it('cards are plain `card` with shadow-card and a dot hairline, no tape and no hard shadow', () => {
    const html = renderToStaticMarkup(<Card labelledBy="h">x</Card>);
    expect(html).toMatch(
      /<section [^>]*class="[^"]*rounded-card bg-card[^"]*shadow-\[0_0_0_1px_var\(--color-dot\),var\(--shadow-card\)\]/,
    );
    expect(html).not.toMatch(/tape|border-ink/);
    expect(html).not.toMatch(INK_SHADOW);
  });

  it('inputs are card stock: `card` with a `soft` outline and the pen caret', () => {
    const html = renderToStaticMarkup(<Field label="Password" name="pw" />);
    const tag = html.match(/<input [^>]*>/)![0];
    expect(tag).toContain('rounded-input bg-card');
    expect(tag).toContain('shadow-[inset_0_0_0_1.5px_var(--color-soft)]');
    expect(tag).toContain('caret-pen');
    expect(tag).not.toMatch(SKETCH_LOOK);
    expect(tag).not.toContain('bg-paper');
  });

  it('buttons are card buttons: pear primary, cream ghost', () => {
    const login = renderToStaticMarkup(
      <AdminFrame view="login">
        <AdminBody view="login" refresh={() => undefined} setForgot={() => undefined} />
      </AdminFrame>,
    );
    expect(login).toMatch(
      /<button type="submit" data-variant="primary" class="card-stock [^"]*card-stock-primary/,
    );
    const shell = renderToStaticMarkup(
      <AdminFrame view="shell">
        <AdminBody view="shell" refresh={() => undefined} setForgot={() => undefined} />
      </AdminFrame>,
    );
    expect(shell).toMatch(/<button type="button" data-variant="ghost" class="card-stock /);
    expect(shell).not.toMatch(SKETCH_LOOK);
  });

  it('a refusal keeps the brick-red ✗ before ink text', () => {
    const html = renderToStaticMarkup(<ErrorLine id="e" text="Wrong password" />);
    expect(html).toMatch(/class="text-red">✗/);
    expect(html).toContain('text-ink');
  });

  it('the debug overlay is a `card`, not an ink-bordered paper box', () => {
    const html = renderToStaticMarkup(
      <DebugReadout stats={{ p50: 40, p95: 90, count: 12 }} offset={0} rtt={{}} players={[]} />,
    );
    expect(html).toContain('rounded-card bg-card');
    expect(html).not.toMatch(/border-ink|bg-paper/);
  });
});

describe('the restyled admin and dev files', () => {
  it('use no sketchbook primitive, no hard ink shadow and no sketchbook hex', () => {
    for (const file of FILES) {
      const src = read(file);
      expect(src, file).not.toMatch(SKETCH_LOOK);
      expect(src, file).not.toContain(SKETCH_BUTTON_CLASS);
      expect(src, file).not.toMatch(
        anyOf(SPIRAL_RINGS, SKETCH_BUTTON, '\\bStamp\\b', 'sketch\\/Tape'),
      );
      expect(src, file).not.toMatch(INK_SHADOW);
      expect(src, file).not.toContain('border-ink');
      expect(src, file).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    }
  });

  it('use no grain, torn edges, tape or dashed sketch lines', () => {
    for (const file of FILES) {
      expect(read(file), file).not.toMatch(
        /paper-grain|paper-fibre|torn-|kraft-tape|KraftTape|border-dashed/,
      );
    }
  });
});
