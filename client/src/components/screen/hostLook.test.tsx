// F93: the token Screen's host UI in the Craft table look (docs/design/CRAFT.md, Host UI). The
// behaviour stays pinned by the HostControls, ScreenSettings, CustomWords and PlayersDialog tests;
// these pin the look.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, PLAYER_COLORS } from '../../../../shared/constants.js';
import type { Phase, PlayerChipView, ScreenView } from '../../../../shared/types.js';
import { t } from '../../lib/copy.js';
import type { ControlId } from '../../lib/hostKeys.js';
import type { GameSocket } from '../../lib/socket.js';
import { CustomWordsPanel } from '../CustomWords.js';
import { ControlBar, ShortcutsHelp } from './HostControls.js';
import { PlayersDialog } from './PlayersDialog.js';
import { SettingsPanel } from './ScreenSettings.js';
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

const noop = () => {};
const socket = {} as GameSocket;
const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');

function view(phase: Phase, paused = false): ScreenView {
  return {
    role: 'screen',
    code: 'KPRW',
    phase,
    paused: paused ? { reasons: ['host'], resumeInMs: null } : null,
    rematchInMs: null,
    rematchFirst: null,
    gameNumber: 1,
    settings: { ...DEFAULT_SETTINGS },
    players: [],
    turn: null,
    host: { code: 'KPRW', customWordCount: 0, categories: [] },
    feed: [],
    almost: [],
    awards: [],
    gallery: [],
    tonight: null,
    nextDrawer: null,
  };
}

const bar = (v: ScreenView, armed: ControlId | null = null) =>
  renderToStaticMarkup(
    <ControlBar
      view={v}
      armed={armed}
      sending={null}
      sound="on"
      fullscreen={false}
      onControl={noop}
      onFullscreen={noop}
      onSound={noop}
      onHelp={noop}
      onPlayers={noop}
      t={t}
    />,
  );

/** The class of the button whose text starts with `label`. */
const buttonClass = (html: string, label: string) =>
  [...html.matchAll(/<button[^>]*class="([^"]*)"[^>]*>(.*?)<\/button>/g)].find((m) =>
    m[2]!
      .replace(/<span aria-hidden="true">.*?<\/span>/g, '')
      .replace(/<[^>]+>/g, '')
      .trim()
      .startsWith(label),
  )?.[1];

const player = (pid: string, name: string, crown = false): PlayerChipView => ({
  pid,
  name,
  color: PLAYER_COLORS[0]!,
  avatar: '🦊',
  connected: true,
  crown,
  isDrawer: false,
  guessed: false,
  turnPoints: 0,
  score: null,
  rank: null,
});

const NO_SKETCHBOOK = anyOf(
  PAPER_DOTS,
  PAPER_RULED,
  SKETCH_BORDER,
  WOBBLY,
  INDEX_CARD,
  SPIRAL_RINGS,
  'sketch\\/Tape',
  'sketch\\/Stamp',
  SKETCH_BUTTON_CLASS,
  INK_SHADOW,
);

describe('the control bar (F93)', () => {
  it('is a level strip of card stock along the bottom edge with the buttons on it', () => {
    const html = bar(view('DRAWING'));
    expect(html).toMatch(
      /^<div role="group" aria-label="Host controls" data-host-bar="true" class="[^"]*card-stock px-/,
    );
    expect(html).not.toMatch(/data-tape|rotate|backdrop-blur|bg-black|bg-desk/);
  });

  it('every control is a card button that presses, with a 44 px floor', () => {
    const html = bar(view('DRAWING'));
    const classes = [...html.matchAll(/<button[^>]*class="([^"]*)"/g)].map((m) => m[1]!);
    expect(classes).toHaveLength(8);
    for (const c of classes) {
      expect(c).toContain('card-stock');
      expect(c).toContain('font-hand');
      expect(c).toContain('min-h-11');
      // The press flattens the edge always and moves the card only under motion-safe.
      expect(c).toContain('not-disabled:active:[--stock-e:1px]');
      expect(c).toContain('motion-safe:not-disabled:active:translate-y-[3px]');
      expect(c).toContain('focus-visible:outline-pen');
      expect(c).not.toMatch(NO_SKETCHBOOK);
    }
  });

  it('Next, Resume and Rematch are pear card stock, the rest cream card', () => {
    expect(buttonClass(bar(view('REVEAL')), 'Next')).toContain('card-stock-primary');
    expect(buttonClass(bar(view('REVEAL', true)), 'Resume')).toContain('card-stock-primary');
    expect(buttonClass(bar(view('FINAL')), 'Rematch')).toContain('card-stock-primary');
    for (const label of ['Pause', 'Skip turn', 'Guess feed', 'End game', 'Players', 'Shortcuts']) {
      const c = buttonClass(bar(view('DRAWING')), label);
      expect(c, label).toContain('card-stock');
      expect(c, label).not.toMatch(/card-stock-(primary|armed)/);
    }
  });

  it('a first tap turns the button brick red until the second', () => {
    expect(buttonClass(bar(view('DRAWING'), 'skip'), 'Tap again to skip')).toContain(
      'card-stock-armed',
    );
    expect(buttonClass(bar(view('DRAWING')), 'Skip turn')).not.toContain('card-stock-armed');
  });

  it('the status line is a grained sticky note with a soft shadow', () => {
    const src = read('./HostControls.tsx');
    expect(src).toMatch(
      /\[background:var\(--paper-grain\),var\(--color-sticky\)\][^']*text-ink shadow-card'/,
    );
  });
});

describe('the shortcuts overlay (F93)', () => {
  const html = renderToStaticMarkup(<ShortcutsHelp onClose={noop} t={t} />);

  it('is a lined card with kraft tape on a paper veil', () => {
    expect(html).toMatch(/^<div class="[^"]*bg-paper\/80/);
    expect(html).toMatch(
      /role="dialog"[^>]*data-lined-card[^>]*class="[^"]*rounded-card \[background:var\(--paper-grain\),var\(--paper-fibre\),var\(--color-card\)\][^"]*shadow-card/,
    );
    expect(html).toMatch(/data-tape="top" class="kraft-tape/);
    expect(html.indexOf('data-tape="top"')).toBeLessThan(html.indexOf('Keyboard shortcuts'));
    // The margin header line under the title, then one shortcut to each rule line.
    expect(html).toMatch(/<h2 id="shortcuts-title" class="[^"]*border-margin/);
    expect(html.match(/<tr class="border-b border-rule">/g)).toHaveLength(11);
    expect(html).not.toMatch(NO_SKETCHBOOK);
  });

  it('keys are small card-stock caps, and Close is a pear card button', () => {
    const caps = [...html.matchAll(/<kbd class="([^"]*)"/g)].map((m) => m[1]!);
    expect(caps.length).toBeGreaterThanOrEqual(11);
    for (const c of caps) expect(c).toMatch(/card-stock .*\[--stock-e:2px\]!/);
    expect(buttonClass(html, 'Close')).toMatch(/card-stock .*card-stock-primary/);
  });
});

describe('the settings sheet (F93)', () => {
  const html = renderToStaticMarkup(
    <SettingsPanel
      settings={{ ...DEFAULT_SETTINGS, categories: ['en-food'] }}
      categories={[
        { id: 'en-food', title: 'Food', emoji: '🍔', wordCount: 64, defaultOn: true },
        { id: 'en-spicy', title: 'Spicy', emoji: '🌶️', wordCount: 61, defaultOn: false },
      ]}
      sending={false}
      error="Could not change that. Try again."
      onSend={noop}
      onClose={noop}
      t={t}
    />,
  );

  it('is a full-page torn Sheet with a scrolling dialog, a plain title and Done a pear card button', () => {
    // The torn Sheet holds the paper; the dialog inside it scrolls, so no mask sits on a scroller.
    expect(html).toMatch(
      /^<div class="absolute inset-0 z-20"><div data-sheet="grain"[^>]*>.*paper-shadow.*torn-top.*<div role="dialog"[^>]*data-sheet="settings" class="h-full overflow-y-auto/,
    );
    expect(html).not.toMatch(/<div role="dialog"[^>]*class="[^"]*torn-top/);
    expect(html).toMatch(/<h2 id="settings-title" class="min-w-0 leading-tight font-normal/);
    expect(buttonClass(html, 'Done')).toMatch(/card-stock .*card-stock-primary/);
    expect(buttonClass(html, 'Done')).toContain('min-h-11!');
    expect(html).not.toMatch(NO_SKETCHBOOK);
  });

  it('each choice is cream card stock that presses, the room’s value pear', () => {
    const options = [
      ...html.matchAll(/<button[^>]*aria-pressed="(true|false)"[^>]*class="([^"]*)"/g),
    ];
    expect(options.length).toBeGreaterThan(20);
    for (const [, , c] of options) {
      expect(c).toMatch(/^card-stock .*active:\[--stock-e:1px\].*aria-pressed:card-stock-primary/);
      expect(c).toContain('min-h-11 min-w-11');
    }
    expect(html).toContain('<legend class="mb-[1vmin] text-soft">');
  });

  it('writes a refusal in brick red', () => {
    expect(html).toMatch(/<p role="status" class="[^"]*text-red">Could not change that/);
  });
});

describe('the custom words sheet (F93)', () => {
  const panel = (count: number, onScreen: boolean) =>
    renderToStaticMarkup(
      <CustomWordsPanel count={count} socket={socket} t={t} onClose={noop} onScreen={onScreen} />,
    );

  it('is a full-page torn Sheet with a card-stock box and card buttons', () => {
    const html = panel(3, true);
    expect(html).toMatch(
      /^<div class="absolute inset-0 z-20"><div data-sheet="grain"[^>]*>.*torn-top.*<div role="dialog"[^>]*data-sheet="custom-words" class="h-full overflow-y-auto/,
    );
    expect(html).toMatch(
      /<textarea[^>]*class="w-full rounded-input bg-card [^"]*shadow-\[inset_0_0_0_1\.5px_var\(--color-soft\)\] caret-pen[^"]*focus-visible:outline-pen/,
    );
    expect(buttonClass(html, 'Done')).toContain('card-stock-primary');
    expect(buttonClass(html, 'Add words')).toContain('card-stock-primary');
    const clear = buttonClass(html, 'Clear all')!;
    expect(clear).toContain('card-stock');
    expect(clear).not.toMatch(/card-stock-(primary|armed)/);
    // The count sits under a 1 px solid hairline, not a dashed rule.
    expect(html).toMatch(/class="[^"]*border-t border-dot pt-\[2vmin\]"/);
    expect(html).not.toMatch(/border-dashed/);
    expect(html).not.toMatch(NO_SKETCHBOOK);
  });

  it('the Screen’s “everyone can see this” is a grained sticky note', () => {
    expect(panel(0, true)).toMatch(
      /<p class="[^"]*\[background:var\(--paper-grain\),var\(--color-sticky\)\][^"]*shadow-card">Everyone can see this screen/,
    );
  });
});

describe('the players sheet (F93)', () => {
  it('is a torn grained Sheet on a paper veil, Close a pear card button, its list card stock', () => {
    const html = renderToStaticMarkup(
      <PlayersDialog
        players={[player('a', 'Mika', true), player('b', 'Jun')]}
        title="Players"
        socket={socket}
        t={t}
        onClose={noop}
      />,
    );
    expect(html).toMatch(/^<div class="[^"]*bg-paper\/80/);
    // The Sheet holds the paper (torn top, fringe, paper shadow); the dialog inside it scrolls.
    expect(html).toMatch(/data-sheet="grain"[^>]*>.*paper-shadow.*torn-top/);
    expect(html.indexOf('data-sheet="grain"')).toBeLessThan(html.indexOf('role="dialog"'));
    expect(html).toMatch(/role="dialog"[^>]*data-sheet="players" class="[^"]*overflow-y-auto/);
    expect(buttonClass(html, 'Close')).toMatch(/card-stock .*card-stock-primary/);
    // HostPlayerList is shared with the phone's Host sheet (F91).
    expect(buttonClass(html, 'Give host crown')).toMatch(/card-stock .*text-ink/);
    expect(html).not.toMatch(NO_SKETCHBOOK);
  });
});

describe('the restyled host files', () => {
  it('use only the Craft tokens: no hex, no white/NN, no display face, no sketchbook primitive', () => {
    for (const file of [
      './HostControls.tsx',
      './ScreenSettings.tsx',
      './PlayersDialog.tsx',
      '../CustomWords.tsx',
      '../HostPlayerList.tsx',
      '../craft/hostSheet.ts',
      '../craft/Sheet.tsx',
    ]) {
      const src = read(file);
      expect(src, file).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
      expect(src, file).not.toMatch(/white\/\d|text-white|bg-white|bg-black|font-display/);
      expect(src, file).not.toContain('legacy-ink');
      expect(src, file).not.toMatch(NO_SKETCHBOOK);
      expect(src, file).not.toMatch(/sketch\/sheet|border-dashed/);
    }
    expect(read('../../index.css')).not.toContain('legacy-ink');
  });
});
