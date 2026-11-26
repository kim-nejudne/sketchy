// The Screen's Craft table frame and lobby (F62, restyled F92): torn sheets on the kraft desk, the
// sugar-paper mat between them, the code on kraft tape, the players as card tags, the lobby's two
// sheets, and the restyled Tap to start and "Jun is back" notes.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, PLAYER_COLORS } from '../../../../shared/constants.js';
import type { PlayerChipView, ScreenView } from '../../../../shared/types.js';
import { t } from '../../lib/copy.js';
import type { GameSocket } from '../../lib/socket.js';
import { PlayerTabs } from './PlayerChip.js';
import { RejoinedToast } from './RejoinedToast.js';
import { ScreenDesk } from './ScreenDesk.js';
import { ScreenLobby } from './ScreenLobby.js';
import { StartOverlay } from './StartOverlay.js';
import {
  anyOf,
  INDEX_CARD,
  INK_SHADOW,
  PAPER_DOTS,
  PAPER_RULED,
  SKETCH_BORDER,
  SKETCH_BUTTON_CLASS,
  SPIRAL_RINGS,
  WOBBLY,
} from '../../retiredSketch.js';

const pointer = vi.hoisted(() => ({ coarse: false }));
vi.mock('../../lib/usePointerCoarse.js', () => ({ usePointerCoarse: () => pointer.coarse }));

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');

const NAMES = [
  'Mika',
  'Jun',
  'Ana',
  'Bea',
  'Carlo',
  'Lou',
  'Pia',
  'Rey',
  'Sol',
  'Tin',
  'Uma',
  'Vic',
];
const chip = (i: number, extra: Partial<PlayerChipView> = {}): PlayerChipView => ({
  pid: `p${i}`,
  name: NAMES[i]!,
  color: PLAYER_COLORS[i]!,
  avatar: '🦊',
  connected: true,
  crown: i === 0,
  isDrawer: false,
  guessed: false,
  turnPoints: 0,
  score: null,
  rank: null,
  ...extra,
});
const players = (n: number) => Array.from({ length: n }, (_, i) => chip(i));

const lobby = (host: boolean, n = 3): ScreenView => ({
  role: 'screen',
  code: 'KPRW',
  phase: 'LOBBY',
  paused: null,
  rematchInMs: null,
  rematchFirst: null,
  gameNumber: 1,
  settings: DEFAULT_SETTINGS,
  players: players(n),
  turn: null,
  host: host ? { code: 'KPRW', customWordCount: 0, categories: [] } : null,
  feed: [],
  almost: [],
  awards: [],
  gallery: [],
  tonight: null,
  nextDrawer: null,
});

beforeEach(() => {
  pointer.coarse = false;
  vi.stubGlobal('window', {
    location: { host: 'sketchy.kimnejudne.dev', origin: 'https://sketchy.kimnejudne.dev' },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('the sheets on the desk', () => {
  const desk = (layout: 'landscape' | 'portrait', code: string | null = 'KPRW') =>
    renderToStaticMarkup(
      <ScreenDesk layout={layout} code={code} left={<p>left</p>} right={<p>right</p>} />,
    );

  it('lays torn sheets with the paper shadow on the desk: no notebook border, no hard shadow', () => {
    const html = desk('landscape');
    expect(html).toMatch(/data-book="true" class="relative z-\[1\] size-full text-ink grid/);
    expect(html.match(/data-sheet="grain"/g)).toHaveLength(2);
    expect(html.match(/paper-shadow/g)).toHaveLength(2);
    expect(html.match(/torn-top/g)).toHaveLength(4);
    expect(html).not.toMatch(anyOf('border-ink', INK_SHADOW, PAPER_DOTS, 'data-rings'));
  });

  it('is a spread in landscape: left sheet, the sugar mat down the gap, right sheet', () => {
    const html = desk('landscape');
    expect(html).toContain('grid-cols-[minmax(0,1.1fr)_4.7vmin_minmax(0,1fr)]');
    expect(html.indexOf('data-page="left"')).toBeLessThan(html.indexOf('>left<'));
    expect(html.indexOf('>left<')).toBeLessThan(html.indexOf('data-mat="column"'));
    expect(html.indexOf('data-mat="column"')).toBeLessThan(html.indexOf('data-page="right"'));
    expect(html.indexOf('data-page="right"')).toBeLessThan(html.indexOf('>right<'));
    expect(html).toMatch(
      /data-mat="column" class="[^"]*\[background:var\(--paper-grain\),var\(--paper-fibre\),var\(--color-sugar\)\] shadow-card my-\[2\.5vmin\]"/,
    );
  });

  it('stacks sheet, mat, sheet in portrait, the mat across', () => {
    const html = desk('portrait');
    expect(html).toContain('grid-rows-[auto_4.2vmin_minmax(0,1fr)]');
    expect(html).toMatch(/data-mat="row" class="[^"]*color-sugar[^"]*mx-\[2\.5vmin\]"/);
    expect(html.indexOf('>left<')).toBeLessThan(html.indexOf('data-mat="row"'));
    expect(html.indexOf('data-mat="row"')).toBeLessThan(html.indexOf('>right<'));
  });

  it('lets a sheet’s content scroll inside the paper rather than clip it', () => {
    expect(desk('landscape')).toMatch(
      /<div class="relative size-full overflow-y-auto overscroll-contain p-\[3vmin\]"><p>left/,
    );
  });

  it('puts the code on a strip of kraft tape under the sheets in Nunito, the code first in portrait', () => {
    const land = desk('landscape');
    expect(land).toContain('data-code-strip');
    expect(land).toMatch(/data-tape="wide" class="kraft-tape/);
    expect(land).toMatch(/sketchy\.kimnejudne\.dev · <strong[^>]*>KPRW<\/strong>/);
    expect(land).toMatch(/font-num text-\[max\(2\.8vmin,14px\)\] font-black text-ink/);
    expect(desk('portrait')).toMatch(/<strong[^>]*>KPRW<\/strong> · sketchy\.kimnejudne\.dev/);
  });

  it('hides the strip when asked (FINAL’s gallery)', () => {
    expect(desk('landscape', null)).not.toContain('data-code-strip');
  });

  it('is one sheet with no mat for `single`', () => {
    const html = renderToStaticMarkup(
      <ScreenDesk layout="landscape" code="KPRW" single={<p>one</p>} />,
    );
    expect(html).toContain('>one<');
    expect(html.match(/data-sheet="grain"/g)).toHaveLength(1);
    expect(html).not.toContain('data-mat');
    expect(html).not.toContain('data-page');
  });

  it('gives the square turn spread the sheets’ whole height, with no border to take off', () => {
    const html = renderToStaticMarkup(
      <ScreenDesk layout="landscape" code="KPRW" square left="l" right="r" />,
    );
    expect(html).toContain(
      'grid-template-columns:min(100cqh, calc(100cqw - 4.7vmin - 31vmin)) 4.7vmin minmax(0, 1fr)',
    );
  });

  it('sizes the desk in vmin, leaving room for the tabs only when there are players', () => {
    const none = desk('landscape');
    const tabs = renderToStaticMarkup(
      <ScreenDesk layout="landscape" code="KPRW" players={players(3)} left="l" right="r" />,
    );
    expect(none).toContain('padding:3vmin 3vmin max(8vmin, 2.5rem) 3vmin');
    expect(tabs).toContain('padding:3vmin 28vmin max(8vmin, 2.5rem) 3vmin');
  });
});

describe('the card tags', () => {
  it('follow the view’s turn order, each with the avatar and the name', () => {
    const html = renderToStaticMarkup(<PlayerTabs players={players(5)} layout="landscape" />);
    const at = NAMES.slice(0, 5).map((n) => html.indexOf(`>${n}<`));
    expect(at.every((x) => x > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(html.match(/data-avatar/g)).toHaveLength(5);
  });

  it('stand in a landscape column, grained card, the colour peeking out on the left', () => {
    const html = renderToStaticMarkup(<PlayerTabs players={players(2)} layout="landscape" />);
    expect(html).toContain('data-tabs="landscape"');
    expect(html).toContain('rounded-[1.9vmin] [background:var(--paper-grain),var(--color-card)]');
    expect(html).toContain(`box-shadow:-1.1vmin 0 0 0 ${PLAYER_COLORS[1]}, var(--shadow-card)`);
    expect(html).toMatch(/data-tab="p1" class="[^"]*pl-\[1\.1vmin\]"/);
    expect(html).not.toMatch(anyOf('border-ink', 'bg-paper', 'border-l-', INK_SHADOW));
  });

  it('write names at 3.6 vmin or more in landscape (≥ 3.5 vh on a TV)', () => {
    const html = renderToStaticMarkup(<PlayerTabs players={players(2)} layout="landscape" />);
    expect(html).toContain('text-[max(3.6vmin,14px)]');
  });

  it('wrap a long name to two lines while the column has room, then truncate', () => {
    const eight = renderToStaticMarkup(<PlayerTabs players={players(8)} layout="landscape" />);
    expect(eight.match(/data-name="true" class="[^"]*line-clamp-2/g)).toHaveLength(8);
    const nine = renderToStaticMarkup(<PlayerTabs players={players(9)} layout="landscape" />);
    expect(nine).not.toContain('line-clamp-2');
    expect(nine.match(/data-name="true" class="[^"]*truncate/g)).toHaveLength(9);
  });

  it('share the column’s height, so twelve fit', () => {
    const html = renderToStaticMarkup(<PlayerTabs players={players(12)} layout="landscape" />);
    expect(html).toContain('grid-template-rows:repeat(12, minmax(0, 8.6vmin))');
    expect(html.match(/data-tab="/g)).toHaveLength(12);
  });

  it('run along the bottom in portrait, the colour peeking out on top, two rows above six players', () => {
    const six = renderToStaticMarkup(<PlayerTabs players={players(6)} layout="portrait" />);
    expect(six).toContain('data-tabs="portrait"');
    expect(six).toContain(`box-shadow:0 -1.1vmin 0 0 ${PLAYER_COLORS[0]}, var(--shadow-card)`);
    expect(six).toMatch(/data-tab="p0" class="[^"]*pt-\[1\.1vmin\]"/);
    expect(six).not.toContain('border-t-');
    expect(six).toContain('grid-template-rows:minmax(0, 1fr)');
    const twelve = renderToStaticMarkup(<PlayerTabs players={players(12)} layout="portrait" />);
    expect(twelve).toContain('grid-template-columns:repeat(6, minmax(0, 1fr))');
    expect(twelve).toContain('grid-template-rows:repeat(2, minmax(0, 1fr))');
    expect(twelve.match(/data-tab="/g)).toHaveLength(12);
  });

  it('keep at least four columns in portrait, so two players get tabs, not banners', () => {
    const html = renderToStaticMarkup(<PlayerTabs players={players(2)} layout="portrait" />);
    expect(html).toContain('grid-template-columns:repeat(4, minmax(0, 1fr))');
  });

  it('crown the host on the avatar, fade an offline player’s avatar, and are buttons only with onSelect', () => {
    const list = [chip(0), chip(1, { connected: false })];
    const html = renderToStaticMarkup(<PlayerTabs players={list} layout="landscape" />);
    expect(html).toContain('👑');
    // The offline name turns soft rather than fading below 4.5:1.
    expect(html).toMatch(
      /data-tab="p1"[^>]*><span class="[^"]*text-soft"[^>]*><span aria-hidden="true" class="relative inline-flex shrink-0 opacity-60"/,
    );
    expect(html).toMatch(
      /data-tab="p0"[^>]*><span class="[^"]*text-ink"[^>]*><span aria-hidden="true" class="relative inline-flex shrink-0"/,
    );
    expect(html).not.toContain('<button');
    const host = renderToStaticMarkup(
      <PlayerTabs players={list} layout="landscape" onSelect={() => {}} />,
    );
    expect(host.match(/<button type="button" aria-haspopup="dialog"/g)).toHaveLength(2);
  });
});

describe('the lobby spread', () => {
  const render = (host: boolean, layout: 'landscape' | 'portrait' = 'landscape', n = 3) =>
    renderToStaticMarkup(
      <ScreenLobby view={lobby(host, n)} socket={{} as GameSocket} t={t} layout={layout} />,
    );

  it('writes the logo, "Join at …", the code as 4 Nunito cells on pen underlines and the QR on a taped card', () => {
    const html = render(false);
    const logo = html.indexOf('Sketchy');
    const join = html.indexOf('Join at sketchy.kimnejudne.dev');
    const cells = html.match(/border-pen text-center font-num[^"]*">([A-Z])</g);
    expect(cells).toHaveLength(4);
    expect(html).toContain('<p class="sr-only">Code: KPRW</p>');
    const tape = html.indexOf('data-tape="tl" class="kraft-tape');
    const qr = html.indexOf('Scan to join');
    expect(logo).toBeGreaterThan(-1);
    expect(join).toBeGreaterThan(logo);
    expect(tape).toBeGreaterThan(join);
    expect(qr).toBeGreaterThan(tape);
    expect(html).toMatch(
      /class="relative shrink-0 rounded-\[1\.1vmin\] bg-card p-\[1\.1vmin\] shadow-card"><span aria-hidden="true" data-tape="tl"/,
    );
    expect(html).toMatch(/<svg role="img"[^>]*class="[^"]*bg-card text-ink"/);
    // The pen scribble under the logo is gone.
    expect(html).toContain(
      '<h1 class="text-[max(8.9vmin,32px)] leading-none font-normal">Sketchy</h1>',
    );
  });

  it('lists How to play under a sentence-case label in soft, each step as the copy writes it', () => {
    const html = render(false);
    expect(html).toMatch(/<h2 id="how-to-play" class="[^"]*text-soft">How to play<\/h2>/);
    expect(html).not.toContain('sr-only">How to play');
    for (const [i, step] of [
      'One person draws on their phone',
      'Everyone else types guesses 🤫',
      'Faster = more points',
    ].entries()) {
      expect(html).toContain(`<li>${i + 1} · ${step}</li>`);
    }
  });

  it('has on the right page "Who’s here", the hosting line, the settings line and Start', () => {
    const html = render(true);
    const right = html.indexOf('data-rings');
    const order = [
      'Who’s here',
      '👑 Mika is hosting · tap a name to change',
      'Classic',
      'Settings',
      'Add your own words',
      'Start game',
    ].map((s) => html.indexOf(s, right));
    expect(order.every((x) => x > right)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html).toMatch(/class="card-stock [^"]*card-stock-primary text-ink[^"]*">Start game/);
    for (const label of ['Settings', 'Add your own words'])
      expect(html).toMatch(new RegExp(`class="card-stock [^"]*min-h-11![^"]*"[^>]*>[^<]*${label}`));
    expect(html).not.toMatch(anyOf(SKETCH_BORDER, INK_SHADOW));
  });

  it('shows the waiting line without the token, and no buttons at all', () => {
    const html = render(false);
    expect(html).toContain('Waiting for 👑 Mika to start');
    expect(html).not.toContain('Start game');
    expect(html).not.toContain('<button');
  });

  it('stands the players as tabs beside the book, buttons on the token Screen', () => {
    expect(render(false)).toContain('data-tabs="landscape"');
    expect(render(true, 'portrait')).toContain('data-tabs="portrait"');
    expect(render(true).match(/data-tab="/g)).toHaveLength(3);
  });

  it('keeps Start and the small buttons on one row in portrait, Start full width in landscape', () => {
    expect(render(true, 'portrait')).toMatch(/min-w-\[16rem\] flex-1[^"]*">Start game/);
    expect(render(true, 'landscape')).toMatch(/w-full[^"]*">Start game/);
  });

  it('writes "Keep this device plugged in" on a grained sticky note', () => {
    pointer.coarse = true;
    expect(render(false)).toMatch(
      /var\(--color-sticky\)\][^"]*shadow-card">🔌 Keep this device plugged in/,
    );
  });
});

describe('the Tap to start veil and "Jun is back"', () => {
  it('is a paper veil with the label on a big pear card and the hint in soft', () => {
    const html = renderToStaticMarkup(<StartOverlay coarse onStart={() => {}} t={t} />);
    expect(html).toContain('bg-paper/95');
    expect(html).toContain('font-hand text-ink');
    expect(html).toMatch(
      /class="card-stock card-stock-primary [^"]*text-\[max\(10vmin,40px\)\][^"]*">Tap to start</,
    );
    expect(html).toMatch(/text-soft">Turns on sound/);
    expect(html).not.toContain('highlight');
  });

  it('writes "Jun is back (new phone)" on a grained sticky note with the card shadow', () => {
    const html = renderToStaticMarkup(<RejoinedToast name="Jun" t={t} />);
    expect(html).toMatch(
      /\[background:var\(--paper-grain\),var\(--color-sticky\)\][^"]*text-ink shadow-card/,
    );
    expect(html).not.toMatch(anyOf(SKETCH_BORDER, INK_SHADOW));
  });
});

describe('the restyled files', () => {
  it('use only the Craft tokens: no hex, no white/NN, no display face, no sketchbook primitive', () => {
    for (const file of [
      './ScreenDesk.tsx',
      './PlayerChip.tsx',
      './ScreenLobby.tsx',
      './StartOverlay.tsx',
      './RejoinedToast.tsx',
      '../../pages/Screen.tsx',
    ]) {
      const src = read(file);
      expect(src, file).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
      expect(src, file).not.toMatch(/white\/\d|text-white|bg-white|font-display/);
      expect(src, file).not.toMatch(
        anyOf(
          PAPER_DOTS,
          PAPER_RULED,
          SKETCH_BORDER,
          WOBBLY,
          INDEX_CARD,
          SPIRAL_RINGS,
          'sketch\\/Tape',
          'sketch\\/Stamp',
          'sketch\\/Highlight',
          SKETCH_BUTTON_CLASS,
          INK_SHADOW,
        ),
      );
    }
  });

  it('puts the grained kraft desk behind every Screen page', () => {
    expect(read('../../pages/Screen.tsx')).toMatch(
      /<main\s+className=\{`relative h-dvh w-screen overflow-hidden \$\{DESK\}[^`]*font-hand text-ink/,
    );
  });
});
