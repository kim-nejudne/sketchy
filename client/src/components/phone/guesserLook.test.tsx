// The Craft guesser phone (F90, after the sketchbook one of F60): markup and source checks. The
// look itself, the "So close!" toast and the fit are checked by the F90 playtest against the mockup
// (`craft.html#craft-drawing`, `-close`, `-gotit`, `-choosing`).
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../../../shared/constants.js';
import type { PlayerChipView, PlayerView } from '../../../../shared/types.js';
import { t, type Translate } from '../../lib/copy.js';
import type { OwnGuess } from '../../lib/phone.js';
import { Sticker } from '../craft/Sticker.js';
import { GuesserTurn } from './GuesserTurn.js';
import { NameInColour } from './NameInColour.js';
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

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const WORD = 'qzsecret';
const MIKA = '#B0307F';

const chip = (pid: string, name: string, extra: Partial<PlayerChipView> = {}): PlayerChipView => ({
  pid,
  name,
  color: '#2457B8',
  connected: true,
  crown: false,
  isDrawer: false,
  avatar: '🐸',
  guessed: false,
  turnPoints: 0,
  score: null,
  rank: null,
  ...extra,
});

/** Jun's view of Mika's turn: stopped timers, so the clock shows exactly `remainingMs`. */
function view(
  phase: 'CHOOSING' | 'DRAWING',
  { remainingMs = 47_000, points = 0 }: { remainingMs?: number; points?: number } = {},
): PlayerView {
  const choosing = phase === 'CHOOSING';
  return {
    role: 'player',
    code: 'KPRW',
    phase,
    paused: null,
    rematchInMs: null,
    rematchFirst: null,
    gameNumber: 1,
    settings: { ...DEFAULT_SETTINGS },
    players: [
      chip('mika', 'Mika', { isDrawer: true, crown: true, color: MIKA, avatar: '🦊' }),
      chip('jun', 'Jun', { guessed: points > 0, turnPoints: points, score: 900, rank: 2 }),
    ],
    turn: {
      id: 3,
      number: 1,
      cycle: 1,
      drawerPid: 'mika',
      drawerName: 'Mika',
      timer: { remainingMs, totalMs: choosing ? 12_000 : 60_000, running: false },
      mask: choosing ? null : [...'________'],
      word: null,
      correct: points > 0 ? [{ pid: 'jun', points, order: 1 }] : [],
      guessed: { guessed: points > 0 ? 1 : 0, of: 1 },
      endReason: null,
      drawerReconnecting: false,
      category: null,
    },
    host: null,
    me: { pid: 'jun', turnPoints: points, score: 900, rank: { rank: 2, of: 2 }, award: null },
    // Even a view that wrongly carried a secret must not put it on a guesser's page.
    secret: {
      turnId: 3,
      choices: null,
      word: { word: WORD, difficulty: 2, custom: false },
      chooseTimer: null,
    },
    lastGuess: null,
  };
}

const render = (v: PlayerView, misses: OwnGuess[] = [], tr: Translate = t) =>
  renderToStaticMarkup(
    <GuesserTurn
      view={v}
      receivedAt={performance.now()}
      misses={misses}
      nearMiss={0}
      onGuess={async () => null}
      onReact={() => {}}
      t={tr}
    />,
  );

describe('the guesser page (F60, F90)', () => {
  it('starts right of the margin line', () => {
    expect(render(view('DRAWING'))).toMatch(/^<div class="[^"]*pl-\[62px\]/);
  });

  it('tops the page with the Nunito clock and "✏️ Mika drawing" in her colour, then the blanks', () => {
    const html = render(view('DRAWING'));
    expect(html).toMatch(/<span role="timer" class="[^"]*font-num text-2xl font-black[^"]*">0:47</);
    expect(html).toContain('<span class="sr-only">✏️ Mika drawing</span>');
    expect(html).toContain(`✏️ <span style="color:${MIKA}">Mika</span> drawing`);
    expect(html.indexOf('role="timer"')).toBeLessThan(html.indexOf('role="img"'));
    expect(html.match(/data-blank="letter"/g)).toHaveLength(8);
  });

  it('writes the clock in red pen in the last 10 s, and only then', () => {
    expect(render(view('DRAWING', { remainingMs: 10_000 }))).toMatch(
      /role="timer" class="[^"]*text-red[^"]*">0:10/,
    );
    expect(render(view('DRAWING', { remainingMs: 11_000 }))).toMatch(
      /role="timer" class="[^"]*text-ink[^"]*">0:11/,
    );
  });

  it('has a card-stock guess field with a pen caret, keeping its input attributes, above the tries', () => {
    const html = render(view('DRAWING'), [{ text: 'pillow', close: false }]);
    expect(html).toMatch(/<form class="flex h-14 items-center/);
    const input = html.match(/<input [^>]*>/)![0];
    expect(input).toMatch(
      /class="h-\[54px\] [^"]*rounded-input bg-card [^"]*shadow-\[inset_0_0_0_1\.5px_var\(--color-soft\)\] caret-pen/,
    );
    expect(input).toContain('text-[24px]');
    for (const attr of [
      'autocomplete="off"',
      'autocorrect="off"',
      'autocapitalize="off"',
      'spellcheck="false"',
      'enterkeyhint="send"',
    ])
      expect(html.toLowerCase()).toContain(attr);
    expect(html.indexOf('<form')).toBeLessThan(html.indexOf('data-try'));
  });

  it('rings the guess field in pen on focus, never with `outline-none`', () => {
    const input = render(view('DRAWING')).match(/<input [^>]*>/)![0];
    expect(input).toMatch(
      /focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pen/,
    );
    expect(input).not.toMatch(/outline-none|outline-hidden/);
  });

  it('sends with a round pen button on a pen-deep edge that presses down', () => {
    const send = render(view('DRAWING')).match(/<button type="submit"[^>]*>/)![0];
    expect(send).toContain('aria-label="Send"');
    expect(send).toMatch(/size-\[52px\][^"]*rounded-full bg-pen text-card/);
    expect(send).toContain('shadow-[0_4px_0_0_var(--color-pen-deep)]');
    expect(send).toContain('active:shadow-[0_1px_0_0_var(--color-pen-deep)]');
    expect(send).toContain('motion-safe:active:translate-y-[3px]');
    expect(send).toMatch(
      /focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pen/,
    );
    expect(send).not.toContain(WOBBLY);
    expect(render(view('DRAWING'))).toMatch(/aria-label="Send"[^>]*><svg [^>]*aria-hidden="true"/);
  });

  it('strikes a wrong try through in brick red with ✗ and circles a close one "close!", newest first', () => {
    const html = render(view('DRAWING'), [
      { text: 'pillow', close: false },
      { text: 'slippers pls', close: true },
    ]);
    const tries = [...html.matchAll(/data-try="(\w+)"/g)].map((m) => m[1]);
    expect(tries).toEqual(['close', 'wrong']);
    expect(html).toMatch(/after:-rotate-\[4deg\] after:bg-red">pillow<\/span>/);
    expect(html).toMatch(/<span aria-hidden="true" class="shrink-0 text-red">✗<\/span>/);
    expect(html).toMatch(
      /slippers pls<\/span><span aria-hidden="true" class="[^"]*rounded-\[50%\] border-2 border-red[^"]*">close!</,
    );
    // Each try sits on a 34 px ruled line.
    expect(html.match(/<li [^>]*class="[^"]*h-\[34px\]/g)).toHaveLength(2);
  });

  it('ends with "👀 Watch the Screen" in soft', () => {
    expect(render(view('DRAWING'))).toMatch(/class="mt-auto[^"]*text-soft">👀 Watch the Screen</);
  });
});

describe('this turn’s points in the margin (F60, F90)', () => {
  it('writes "+270 this turn" in brick-red Nunito in the margin, and never a rank', () => {
    const html = render(view('DRAWING', { points: 270 }));
    expect(html).toMatch(
      /data-margin-points="true" class="absolute [^"]*left-0 w-\[46px\][^"]*text-red/,
    );
    expect(html).toContain('<span class="sr-only">+270 this turn</span>');
    expect(html).toMatch(/font-num[^"]*">\+270<\/span><span aria-hidden="true"[^>]*>this turn</);
    // Jun is 2nd with 900; neither shows mid-turn.
    expect(html).not.toMatch(/2nd|#2|900/);
  });

  it('is never "+0"', () => {
    for (const v of [view('DRAWING'), view('CHOOSING')]) {
      const html = render(v);
      expect(html).not.toContain('+0');
      expect(html).not.toContain('data-margin-points');
    }
  });
});

describe('got it (F60, F90)', () => {
  const html = render(view('DRAWING', { points: 270 }));

  it('shows a big ✓ in the success colour, "Got it!" and a +270 coral sticker, never the word', () => {
    expect(html).toMatch(/data-gotit="true"/);
    expect(html).toMatch(/text-success">✓</);
    expect(html).toMatch(/text-\[44px\][^"]*">Got it!</);
    expect(html).toMatch(/data-sticker="true" class="[^"]*var\(--color-coral\)[^"]*"><span>\+270</);
    expect(html).not.toContain('data-stamp');
    expect(html).toContain('<span class="sr-only">✓ You got it! +270</span>');
    expect(html).not.toContain('qz');
  });

  it('drops the blanks and the guess field, then offers the reactions as 56 px round card buttons', () => {
    expect(html).not.toContain('data-blank');
    expect(html).not.toContain('<input');
    const reactions = html.match(/<button type="button" aria-label="Send [^"]+"[^>]*>/g)!;
    expect(reactions).toHaveLength(6);
    for (const b of reactions) {
      expect(b).toMatch(/class="card-stock grid size-14 place-items-center rounded-full /);
      expect(b).toContain('active:[--stock-e:1px]');
      expect(b).toContain('motion-safe:active:translate-y-[3px]');
      expect(b).toMatch(
        /focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pen/,
      );
      expect(b).not.toMatch(anyOf(WOBBLY, 'border-ink', INK_SHADOW));
      // None sent yet: none pear, none resting.
      expect(b).not.toMatch(/card-stock-primary|opacity-50/);
    }
    expect(html.indexOf('data-gotit')).toBeLessThan(html.indexOf('role="group"'));
  });
});

describe('the drawer choosing (F60, F90)', () => {
  const html = render(view('CHOOSING', { remainingMs: 10_000 }));

  it('shows Mika’s avatar, "Mika is choosing a word…" in her colour and the ring', () => {
    expect(html).toMatch(
      /data-avatar="true"[^>]*style="box-shadow:inset 0 0 0 calc\(2px \+ 64px \* 0\.015\) #B0307F[^"]*width:64px/,
    );
    expect(html).toContain('<span class="sr-only">Mika is choosing a word…</span>');
    expect(html).toContain(`<span style="color:${MIKA}">Mika</span> is choosing a word…`);
    expect(html).toMatch(/<span role="timer" aria-label="10s"><span [^>]*style="width:96px/);
    expect(html).not.toContain('<input');
    expect(html).not.toContain('qz');
  });
});

describe('the helpers (F60)', () => {
  it('NameInColour writes the plain line when there is no player', () => {
    expect(
      renderToStaticMarkup(
        <NameInColour say={(name) => `Waiting for ${name}`} player={undefined} />,
      ),
    ).toBe('Waiting for ');
  });

  it('Sticker (got it) is Nunito in ink on a tilted coral pill, its figures level', () => {
    const html = renderToStaticMarkup(<Sticker value="+270" />);
    expect(html).toMatch(/-rotate-4 [^"]*rounded-full [^"]*var\(--color-coral\)[^"]*font-num/);
    expect(html).toContain('*:rotate-4');
    expect(html).toContain('text-[30px]');
    expect(html).toContain('text-ink');
  });
});

describe('the restyled files (F90)', () => {
  it('use only Craft tokens: no hex, white or sketchbook primitive, no hard ink shadow', () => {
    for (const file of ['./GuesserTurn.tsx', './NameInColour.tsx']) {
      const src = read(file);
      expect(src, file).not.toMatch(/#[0-9A-Fa-f]{3,8}\b|white\/\d|text-white|bg-white/);
      expect(src, file).not.toMatch(
        anyOf(
          PAPER_DOTS,
          PAPER_RULED,
          SKETCH_BORDER,
          WOBBLY,
          INDEX_CARD,
          SPIRAL_RINGS,
          '\\bTape\\b',
          '\\bStamp\\b',
          SKETCH_BUTTON_CLASS,
        ),
      );
      expect(src, file).not.toMatch(anyOf(INK_SHADOW));
    }
  });

  it('put the guesser’s turn on a lined sheet, and no page of the game is dark any more (F61, F88)', () => {
    const play = read('../../pages/Play.tsx');
    expect(play).toContain("const lined = (view.phase === 'LOBBY' && !view.host) || guesserPage;");
    expect(play).toMatch(/<Sheet\s+lined=\{lined\}/);
    expect(play).not.toContain('legacy-');
  });
});

describe('the category chip (F79)', () => {
  const withCategory = (v: PlayerView): PlayerView => ({
    ...v,
    turn: { ...v.turn!, category: { kind: 'category', title: 'Food', emoji: '🍔' } },
  });

  it('sits under the blanks, on a line of its own', () => {
    const html = render(withCategory(view('DRAWING')));
    const blanks = html.indexOf('role="img"');
    const chipAt = html.indexOf('data-category-chip');
    expect(chipAt).toBeGreaterThan(blanks);
    expect(html.slice(blanks, chipAt)).toContain('</div>');
    expect(html.slice(chipAt)).toContain('>Food</span>');
  });

  it('stays after a correct guess, still without the word', () => {
    const html = render(withCategory(view('DRAWING', { points: 270 })));
    expect(html).toContain('data-category-chip');
    expect(html).not.toContain(WORD);
  });

  it('is not shown with no category (choosing)', () => {
    expect(render(view('CHOOSING'))).not.toContain('data-category-chip');
  });
});
