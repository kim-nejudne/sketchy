// The Screen's scoreboard and final on the craft table (F96, was the sketchbook's F66): one grained
// sheet with the rank in `pen`, mint bars with a `success` outline in a `dot` track, ↑n/↓n and rows
// sliding from their place before the round's last turn; the final's card-stock podium in the
// player colours with `paper` numerals (2-1-3, rising 3rd, 2nd, 1st), 4th and later on a line,
// sticky award notes with the winner's colour peeking out, the gallery's taped `canvas` cards, the
// lightbox sheet, the Tonight card and the token Screen's Rematch / Back to lobby card buttons.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../../../../shared/constants.js';
import type { PlayerChipView, ScreenView } from '../../../../shared/types.js';
import { t } from '../../lib/copy.js';
import type { ScreenGallery as GalleryStore } from '../../lib/gallery.js';
import type { GameSocket } from '../../lib/socket.js';
import { sheetWidth } from './ScreenGallery.js';
import { ScreenStandings, previousPlaces } from './ScreenStandings.js';
import {
  anyOf,
  INDEX_CARD,
  INK_SHADOW,
  PAPER_DOTS,
  PAPER_RULED,
  SKETCH_BORDER,
  SKETCH_BUTTON_CLASS,
  SKETCH_HEX,
  SPIRAL_RINGS,
  WOBBLY,
} from '../../retiredSketch.js';

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');

beforeAll(() => {
  vi.stubGlobal('window', {
    location: { host: 'sketchy.kimnejudne.dev', origin: 'https://sketchy.kimnejudne.dev' },
  });
});
afterAll(() => vi.unstubAllGlobals());

const chip = (
  pid: string,
  color: string,
  score: number,
  rank: number,
  prevRank?: number,
): PlayerChipView => ({
  pid,
  name: pid,
  color,
  connected: true,
  crown: false,
  isDrawer: false,
  avatar: '🦊',
  guessed: false,
  turnPoints: 0,
  score,
  rank,
  ...(prevRank === undefined ? {} : { prevRank }),
});

// Join order: Mika, Jun, Ana, Bea, Carlo. Before the last turn: Ana, Mika, Jun, Bea, Carlo.
const PLAYERS = [
  chip('Mika', '#B5321A', 640, 3, 2),
  chip('Jun', '#1A7A4A', 980, 1, 3),
  chip('Ana', '#2B55B8', 905, 2, 1),
  chip('Bea', '#A0327A', 520, 4, 4),
  chip('Carlo', '#7A5A0A', 310, 5, 5),
];

function view(phase: 'SCOREBOARD' | 'FINAL', extra: Partial<ScreenView> = {}): ScreenView {
  return {
    role: 'screen',
    code: 'KPRW',
    phase,
    paused: null,
    rematchInMs: null,
    rematchFirst: null,
    gameNumber: 1,
    settings: { ...DEFAULT_SETTINGS, cycles: 2 },
    players: PLAYERS,
    turn: { cycle: 1 } as ScreenView['turn'],
    host: null,
    feed: [],
    almost: [],
    awards: [],
    gallery: [],
    tonight: null,
    nextDrawer: null,
    ...extra,
  };
}

const store: GalleryStore = {
  want: () => {},
  retry: () => {},
  get: () => undefined,
  version: () => 0,
  subscribe: () => () => {},
  clear: () => {},
};
const socket = { connected: true } as unknown as GameSocket;

const render = (
  v: ScreenView,
  layout: 'landscape' | 'portrait' = 'landscape',
  withSocket = false,
) =>
  renderToStaticMarkup(
    <ScreenStandings
      view={v}
      layout={layout}
      gallery={store}
      {...(withSocket ? { socket } : {})}
      t={t}
    />,
  );

/** A chip as the final's view carries it: no previous rank. */
function withoutPrev(p: PlayerChipView): PlayerChipView {
  const copy = { ...p };
  delete copy.prevRank;
  return copy;
}

/** The markup of one scoreboard row. */
const row = (html: string, pid: string) => {
  const at = html.indexOf(`data-row="${pid}"`);
  return html.slice(at, html.indexOf('</li>', at));
};

describe('the scoreboard sheet (F96)', () => {
  it('is one grained sheet on the desk, "Round 1 of 2 done", with no tabs and the code strip', () => {
    const html = render(view('SCOREBOARD'));
    expect(html).toContain('data-book');
    expect(html).not.toContain('data-page=');
    expect(html).toContain('data-sheet="grain"');
    expect(html).toContain('Round 1 of 2 done');
    expect(html).not.toContain('data-tab');
    expect(html).toContain('data-code-strip');
    expect(html).not.toContain('legacy-night');
  });

  it('each row: rank in pen, avatar, name in colour, a mint bar in a dot track, the score', () => {
    const jun = row(render(view('SCOREBOARD')), 'Jun');
    const at = (s: string) => jun.indexOf(s);
    expect(at('>1<')).toBeGreaterThan(-1);
    expect(at('data-avatar')).toBeGreaterThan(at('>1<'));
    expect(jun).toMatch(/color:#1A7A4A[^>]*>Jun</);
    expect(at('data-bar')).toBeGreaterThan(at('>Jun<'));
    expect(at('>980<')).toBeGreaterThan(at('data-bar'));
    expect(jun).toMatch(/class="[^"]*font-num[^"]*text-pen[^"]*"><span aria-hidden="true">1</);
    // The track is a pale `dot` pill with no ink border.
    expect(jun).toMatch(/data-bar[^>]*class="[^"]*rounded-full[^"]*bg-dot\/60/);
    expect(jun).not.toMatch(/data-bar[^>]*border-ink/);
    // The leader's bar is full; the others are a share of the leader's score, all mint.
    expect(jun).toContain('style="width:100%"');
    expect(row(render(view('SCOREBOARD')), 'Carlo')).toContain('style="width:32%"');
    expect(jun).not.toContain('background:#1A7A4A');
    expect(jun).toMatch(/>980</);
    expect(jun).toMatch(/font-num[^"]*font-black[^>]*>980</);
  });

  it('the bar is grained mint with a 2 px success outline, so it reads at 3:1+ on the paper', () => {
    const bar = row(render(view('SCOREBOARD')), 'Jun').split('data-bar')[1]!;
    const fill = bar.slice(bar.indexOf('<i'), bar.indexOf('</i>'));
    expect(fill).toContain('[background:var(--paper-grain),var(--color-mint)]');
    expect(fill).toContain('shadow-[inset_0_0_0_2px_var(--color-success)]');
    expect(fill).toContain('rounded-full');
  });

  it('↑n in the success colour, ↓n in red pen, nothing for a row that stayed', () => {
    const html = render(view('SCOREBOARD'));
    expect(row(html, 'Jun')).toMatch(/data-move="up"[^>]*text-success/);
    expect(row(html, 'Jun')).toContain('↑2');
    expect(row(html, 'Jun')).toContain('up 2');
    expect(row(html, 'Ana')).toMatch(/data-move="down"[^>]*text-red/);
    expect(row(html, 'Ana')).toContain('↓1');
    expect(row(html, 'Mika')).toContain('↓1');
    expect(row(html, 'Bea')).not.toContain('data-move');
    // No previous ranks in the view: no arrows at all.
    const none = view('SCOREBOARD', {
      players: PLAYERS.map(withoutPrev),
    });
    expect(render(none)).not.toContain('data-move');
  });

  it('says the move in words both ways', () => {
    const html = render(view('SCOREBOARD'));
    expect(row(html, 'Jun')).toContain('up 2');
    expect(row(html, 'Ana')).toContain('down 1');
  });

  it('rows slide from their place before the last turn and the bars grow, behind motion-safe', () => {
    const html = render(view('SCOREBOARD'));
    // Jun was 3rd (place 2), now 1st: he slides up from two rows down.
    expect(row(html, 'Jun')).toContain('--move-y:calc(2 * (100% + 1.5vmin))');
    expect(row(html, 'Ana')).toContain('--move-y:calc(-1 * (100% + 1.5vmin))');
    expect(row(html, 'Bea')).toContain('--move-y:calc(0 * (100% + 1.5vmin))');
    expect(html).toMatch(/data-row="Jun"[^>]*motion-safe:animate-move/);
    expect(html).toMatch(/motion-safe:animate-grow/);
    const css = read('../../index.css');
    expect(css).toContain('--animate-move: move 0.9s');
    expect(css).toContain('--animate-grow: grow 1s');
    expect(css).toMatch(/@keyframes move \{\s*from \{\s*transform: translate\(var\(--move-x/);
  });

  it('in two columns a row slides across as well as up', () => {
    // Eight players: four rows a column. P7 was first and is now last (column 2, row 4).
    const eight = Array.from({ length: 8 }, (_, i) =>
      chip(`P${i}`, '#2B55B8', 800 - i * 10, i + 1, i === 7 ? 1 : i + 2),
    );
    const html = render(view('SCOREBOARD', { players: eight }));
    expect(html).toContain('grid-cols-2');
    expect(row(html, 'P7')).toContain('--move-x:calc(-1 * (100% + 5vmin))');
    expect(row(html, 'P7')).toContain('--move-y:calc(-3 * (100% + 1.5vmin))');
  });

  it('previousPlaces orders by the previous rank, ties in the view’s order', () => {
    expect(previousPlaces(PLAYERS)).toEqual(
      new Map([
        ['Ana', 0],
        ['Mika', 1],
        ['Jun', 2],
        ['Bea', 3],
        ['Carlo', 4],
      ]),
    );
    const tied = [
      chip('A', '#000', 0, 1, 2),
      chip('B', '#000', 0, 1, 1),
      chip('C', '#000', 0, 1, 2),
    ];
    expect([...previousPlaces(tied)!.entries()]).toEqual([
      ['B', 0],
      ['A', 1],
      ['C', 2],
    ]);
    expect(previousPlaces([chip('A', '#000', 0, 1)])).toBeNull();
  });
});

describe('the final spread (F96)', () => {
  const DRAWINGS: ScreenView['gallery'] = Array.from({ length: 5 }, (_, i) => ({
    turnId: i + 1,
    drawerPid: PLAYERS[i]!.pid,
    word: `word${i}`,
  }));
  const final = (extra: Partial<ScreenView> = {}) =>
    view('FINAL', {
      players: PLAYERS.map(withoutPrev),
      gallery: DRAWINGS,
      awards: [
        { kind: 'picasso', pid: 'Mika' },
        { kind: 'speedDemon', pid: 'Jun' },
      ],
      ...extra,
    });

  it('is a spread: the podium on the left page; awards, gallery and actions on the right', () => {
    const host = { host: { customWords: 0 } } as unknown as Partial<ScreenView>;
    const html = render(final(host), 'landscape', true);
    const left = html.indexOf('data-page="left"');
    const right = html.indexOf('data-page="right"');
    expect(left).toBeGreaterThan(-1);
    expect(html.indexOf('data-podium')).toBeGreaterThan(left);
    expect(html.indexOf('data-podium')).toBeLessThan(right);
    expect(html.indexOf('data-awards')).toBeGreaterThan(right);
    expect(html.indexOf('data-gallery')).toBeGreaterThan(html.indexOf('data-awards'));
    expect(html.indexOf('data-final-action="rematch"')).toBeGreaterThan(
      html.indexOf('data-gallery'),
    );
    // FINAL's gallery takes the room: no code strip, no tabs.
    expect(html).not.toContain('data-code-strip');
    expect(html).not.toContain('data-tab');
  });

  it('the podium stands 2-1-3, listed 1-2-3, in card-stock blocks in the player colours', () => {
    const html = render(final());
    const places = [...html.matchAll(/data-podium-place="(\d)" class="([^"]*)"/g)];
    expect(places.map((m) => m[1])).toEqual(['1', '2', '3']);
    expect(places[0]![2]).toContain('order-2');
    expect(places[1]![2]).toContain('order-1');
    expect(places[2]![2]).toContain('order-3');
    expect(html.match(/data-block/g)).toHaveLength(3);
    // The block stands last; screen readers hear "1. Jun 980" from the name line.
    const first = html.slice(html.indexOf('data-podium-place="1"'));
    expect(first).toMatch(/data-block[^>]*order-last/);
    expect(first).toMatch(/<span class="sr-only">1\.<\/span> <span>Jun<\/span>/);
    // Grained card stock in the player's colour, rounded on top, with a darker edge below and the
    // soft card shadow; no ink border, no hard shadow.
    const block = first.slice(first.indexOf('<span aria-hidden="true" data-block'));
    expect(block).toContain('[background:var(--paper-grain),var(--pc)]');
    expect(block).toContain('rounded-[14px_14px_4px_4px]');
    expect(block).toContain(
      'box-shadow:0 max(4px, 0.6vmin) 0 0 color-mix(in oklab, #1A7A4A 70%, var(--color-ink)), var(--shadow-card)',
    );
    expect(block).not.toContain('border-ink');
    expect(html).toContain('--pc:#1A7A4A;height:22vmin');
    // Shorter in portrait, where the podium's page shares the height with the gallery's.
    expect(render(final(), 'portrait')).toContain('--pc:#1A7A4A;height:13vmin');
    expect(html).toContain('--pc:#2B55B8;height:15vmin');
    expect(html).toContain('--pc:#B5321A;height:10vmin');
  });

  it('the blocks carry paper numerals in Nunito; the medal stands before the name', () => {
    const html = render(final());
    const numerals = [...html.matchAll(/data-block="true" class="([^"]*)"[^>]*>(\d)</g)];
    expect(numerals.map((m) => m[2])).toEqual(['1', '2', '3']);
    for (const [, cls] of numerals) {
      expect(cls).toContain('text-paper');
      expect(cls).toMatch(/font-num.*font-black/);
    }
    expect(html).toMatch(
      /<span aria-hidden="true">🥇<\/span><span class="sr-only">1\.<\/span> <span>Jun</,
    );
  });

  it('a tie for first stands as tall as first', () => {
    const tied = final({
      players: [
        chip('Ana', '#2B55B8', 900, 1),
        chip('Bea', '#A0327A', 900, 1),
        chip('Jun', '#1A7A4A', 100, 3),
      ],
    });
    expect(render(tied).match(/height:22vmin/g)).toHaveLength(2);
  });

  it('the blocks rise 3rd, then 2nd, then 1st, behind motion-safe', () => {
    const html = render(final());
    const delay = (place: number) =>
      Number(
        html.match(new RegExp(`data-podium-place="${place}"[^>]*animation-delay:(\\d+)ms`))![1],
      );
    expect(delay(3)).toBeLessThan(delay(2));
    expect(delay(2)).toBeLessThan(delay(1));
    expect(html).toMatch(/data-podium-place="1"[^>]*motion-safe:animate-rise/);
    const css = read('../../index.css');
    expect(css).toContain('--animate-rise: rise 0.7s var(--ease-snap) both;');
    // Blocks rise about 40 px on a 720 px frame and fade in, with no overshoot.
    expect(css).toMatch(
      /@keyframes rise \{\s*from \{\s*transform: translateY\(5\.5vmin\);\s*opacity: 0;/,
    );
  });

  it('4th and later sit on one line, after the podium', () => {
    const html = render(final());
    const rest = html.slice(
      html.indexOf('data-rest'),
      html.indexOf('</ol>', html.indexOf('data-rest')),
    );
    expect(rest).toMatch(/>4\.<.*>Bea<.*>520<.*>5\.<.*>Carlo<.*>310</);
    expect(html.indexOf('data-rest')).toBeGreaterThan(html.indexOf('data-podium'));
    // Three players: nobody past the podium, no line.
    expect(render(final({ players: PLAYERS.slice(0, 3) }))).not.toContain('data-rest');
  });

  it('awards are grained sticky notes with kraft tape and the winner’s colour peeking out left', () => {
    const html = render(final());
    const notes = [...html.matchAll(/<li data-award="[^"]*" class="([^"]*)" style="([^"]*)"/g)];
    expect(notes).toHaveLength(2);
    for (const [, cls] of notes) {
      expect(cls).toContain('[background:var(--paper-grain),var(--color-sticky)]');
      expect(cls).toContain('rounded-[4px_4px_14px_4px]');
      expect(cls).not.toMatch(anyOf('border-l', INK_SHADOW));
    }
    expect(notes[0]![2]).toContain(
      'box-shadow:calc(-1 * max(5px, 0.8vmin)) 0 0 0 #B5321A, var(--shadow-card)',
    );
    expect(notes[1]![2]).toContain('0 0 0 #1A7A4A');
    const award = html.slice(html.indexOf('data-award="picasso"'));
    expect(award.slice(0, award.indexOf('</li>'))).toMatch(/data-tape="top" class="kraft-tape/);
    // The peek paints into the sheet's padding, so the list keeps its width (three notes a row).
    const list = html.slice(html.indexOf('data-awards')).match(/<ul class="([^"]*)"/)![1]!;
    expect(list).toContain('gap-x-[1.6vmin]');
    expect(list).not.toMatch(/\bpl-/);
  });

  it('the awards and gallery headings are sentence-case labels in soft, not eyebrows', () => {
    const html = render(final());
    for (const id of ['awards-title', 'gallery-title']) {
      const h = html.match(new RegExp(`id="${id}" class="([^"]*)"`))![1]!;
      expect(h, id).toContain('text-soft');
      expect(h, id).not.toMatch(/uppercase|tracking-/);
    }
    expect(html).toContain('Tonight’s awards');
    // The gallery's rule is a 1 px solid hairline.
    expect(html).toContain('h-0 flex-1 border-t border-dot');
    expect(html).not.toContain('border-dashed');
  });

  it('the gallery is taped canvas cards, two rows from five drawings, sized from the page', () => {
    const html = render(final());
    // `data-sheet="true"` is a gallery sheet; the desk's torn sheets are `data-sheet="grain"`.
    expect(html.match(/data-sheet="true"/g)).toHaveLength(5);
    const sheet = html.slice(html.indexOf('data-sheet="true"'));
    const card = sheet.slice(0, sheet.indexOf('</li>'));
    expect(card).toMatch(
      /<button[^>]*class="[^"]*rounded-lg bg-canvas[^"]*shadow-card ring-1 ring-dot/,
    );
    expect(card).not.toMatch(anyOf('border-ink', INK_SHADOW));
    expect(card).toMatch(/data-tape="top" class="kraft-tape/);
    expect(html).toContain('grid-template-rows:repeat(2, minmax(0, 1fr))');
    expect(html).toContain(`grid-auto-columns:${sheetWidth(2)}`);
    const four = render(final({ gallery: DRAWINGS.slice(0, 4) }));
    expect(four).toContain('grid-template-rows:repeat(1, minmax(0, 1fr))');
    expect(sheetWidth(1)).toBe(
      'max(8vmin, min(33cqw, calc((100cqh - 12px - 0 * 2vmin) / 1 - 2 * 1.15 * max(3.5vmin, 14px) - 2.2vmin)))',
    );
  });

  it('the gallery arrows are card buttons with the 44 px floor', () => {
    const html = render(final());
    const prev = html.match(/<button type="button" class="([^"]*)"[^>]*>‹</)![1]!;
    const next = html.match(/<button type="button" class="([^"]*)"[^>]*>›</)![1]!;
    for (const cls of [prev, next]) {
      expect(cls).toContain('card-stock');
      expect(cls).toContain('size-[max(6vmin,44px)]');
      expect(cls).toContain('focus-visible:outline-pen');
      expect(cls).not.toMatch(anyOf(SKETCH_BORDER, INK_SHADOW));
    }
  });

  it('the lightbox is a torn grained sheet on the kraft desk, the drawing a taped canvas card', () => {
    const src = read('./ScreenGallery.tsx');
    const viewer = src.slice(src.indexOf('function GalleryViewer'));
    expect(viewer).toContain('fixed inset-0 z-[15] ${DESK}');
    expect(viewer).toMatch(/<Sheet className="flex size-full/);
    expect(viewer).toContain('rounded-[10px] bg-canvas shadow-card ring-1 ring-dot');
    expect(viewer.match(/<KraftTape place="t[lr]" \/>/g)).toHaveLength(2);
    expect(viewer).toContain('const button = `${CARD_PRESS}');
    // ← → still page through and Esc closes (the gallery's key handler, `galleryKey`).
    expect(src).toContain('galleryKey(e.key, openIndex, drawings.length, counting)');
  });

  it('Rematch and Back to lobby are card buttons on the token Screen only, gone during the countdown', () => {
    const host = { host: { customWords: 0 } } as unknown as Partial<ScreenView>;
    const html = render(final(host), 'landscape', true);
    expect(html).toMatch(
      /data-final-action="rematch"[^>]*card-stock [^>]*card-stock-primary[^>]*>Rematch</,
    );
    expect(html).toMatch(/data-final-action="backToLobby"[^>]*card-stock [^>]*>Back to lobby</);
    expect(html).not.toMatch(/data-final-action="backToLobby"[^>]*card-stock-primary/);
    expect(html).not.toContain(SKETCH_BORDER);
    expect(render(final(), 'landscape', true)).not.toContain('data-final-action');
    expect(render(final({ ...host, rematchInMs: 2000 }), 'landscape', true)).not.toContain(
      'data-final-action',
    );
  });

  it('portrait puts Rematch and Back to lobby beside the title, so the gallery keeps its height', () => {
    const host = { host: { customWords: 0 } } as unknown as Partial<ScreenView>;
    const html = render(final(host), 'portrait', true);
    const mat = html.indexOf('data-mat="row"');
    expect(html.indexOf('data-final-action="rematch"')).toBeGreaterThan(
      html.indexOf('Final scores'),
    );
    expect(html.indexOf('data-final-action="rematch"')).toBeLessThan(html.indexOf('data-podium'));
    expect(html.indexOf('data-final-action="rematch"')).toBeLessThan(mat);
    expect(html.match(/data-final-action="rematch"/g)).toHaveLength(1);
  });

  it('portrait stacks the podium page over the gallery page', () => {
    const html = render(final(), 'portrait');
    expect(html).toContain('data-desk="portrait"');
    expect(html).toContain('data-mat="row"');
    expect(html.indexOf('data-podium')).toBeLessThan(html.indexOf('data-mat="row"'));
    expect(html.indexOf('data-gallery')).toBeGreaterThan(html.indexOf('data-mat="row"'));
  });

  it('Tonight is a grained card with a margin line under its heading, no ink border or hard shadow', () => {
    const tonight = [{ pid: 'Cy', name: 'Cy', color: '#2B55B8', total: 1100, rank: 1 }];
    const html = render(final({ gameNumber: 2, tonight }));
    const cls = html.match(/data-tonight="true" class="([^"]*)"/)![1]!;
    expect(cls).toContain('rounded-card');
    expect(cls).toContain('[background:var(--paper-grain),var(--color-card)]');
    expect(cls).toContain('shadow-card ring-1 ring-dot');
    expect(cls).not.toMatch(anyOf('border-ink', 'bg-paper', INK_SHADOW));
    expect(html).toMatch(/id="tonight-title" class="[^"]*border-margin/);
    expect(html).toContain('Tonight · 2 games');
  });
});

describe('the restyled standings files', () => {
  it('use only the Craft tokens and primitives: no sketchbook primitive, no hard ink shadow', () => {
    for (const file of ['./ScreenStandings.tsx', './ScreenAwards.tsx', './ScreenGallery.tsx']) {
      const src = read(file);
      expect(src, file).not.toMatch(
        anyOf(
          PAPER_DOTS,
          PAPER_RULED,
          SKETCH_BORDER,
          WOBBLY,
          INDEX_CARD,
          SPIRAL_RINGS,
          SKETCH_BUTTON_CLASS,
          '\\bStamp\\b',
          'sketch\\/Tape',
        ),
      );
      expect(src, file).not.toMatch(anyOf(INK_SHADOW));
      expect(src, file).not.toMatch(SKETCH_HEX);
    }
  });

  it('use no hex, no white/NN, no display face, no dark page', () => {
    for (const file of ['./ScreenStandings.tsx', './ScreenAwards.tsx', './ScreenGallery.tsx']) {
      const src = read(file);
      expect(src, file).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
      expect(src, file).not.toMatch(
        /white\/\d|text-white|bg-black|font-display|font-bold|font-semibold|legacy-/,
      );
    }
  });
});
