// The Craft phone shell and lobby (F88): markup and source checks. The look itself is checked by
// the F88 playtest against the mockup (`craft.html#craft-lobby`).
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../../../shared/constants.js';
import type { PlayerChipView, PlayerView } from '../../../../shared/types.js';
import { t } from '../../lib/copy.js';
import type { GameSocket } from '../../lib/socket.js';
import { ConnectionDot } from './ConnectionDot.js';
import { ChangeAvatarDialog } from './ChangeAvatar.js';
import { LeaveButton } from './LeaveButton.js';
import { PhoneLobby } from './PhoneLobby.js';
import {
  anyOf,
  SKETCH_BUTTON,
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
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

const chip = (pid: string, name: string, color: string, extra: Partial<PlayerChipView> = {}) =>
  ({
    pid,
    name,
    color,
    connected: true,
    crown: false,
    isDrawer: false,
    avatar: '🦊',
    guessed: false,
    turnPoints: 0,
    score: null,
    rank: null,
    ...extra,
  }) satisfies PlayerChipView;

/** Jun's lobby; Mika holds the crown unless `host` makes it Jun's. */
function view(host: boolean, extra: PlayerChipView[] = []): PlayerView {
  return {
    role: 'player',
    code: 'KPRW',
    phase: 'LOBBY',
    paused: null,
    rematchInMs: null,
    rematchFirst: null,
    gameNumber: 1,
    settings: DEFAULT_SETTINGS,
    players: [
      chip('mika', 'Mika', '#B0307F', { crown: !host }),
      chip('jun', 'Jun', '#1A7A4A', { crown: host, avatar: '🚀' }),
      ...extra,
    ],
    turn: null,
    host: host ? { code: 'KPRW', customWordCount: 0, categories: [] } : null,
    me: { pid: 'jun', turnPoints: 0, score: null, rank: null, award: null },
    secret: null,
    lastGuess: null,
  };
}

const lobby = (v: PlayerView) =>
  renderToStaticMarkup(
    <PhoneLobby view={v} socket={socket} onLeave={noop} onAvatarSaved={noop} t={t} />,
  );

describe('the guest lobby (F88)', () => {
  const html = lobby(view(false, [chip('ana', 'Ana', '#2457B8', { connected: false })]));

  it('starts right of the lined page’s margin', () => {
    expect(html).toContain('pl-[62px]');
  });

  it('shows a 64 px disc avatar (the Change avatar button) beside "You’re in, Jun!"', () => {
    expect(html).toMatch(/aria-label="Change avatar"[^>]*><span[^>]*data-avatar[^>]*width:4rem/);
    expect(html).toMatch(/<h1 class="[^"]*text-\[30px\][^"]*">You’re in, Jun!<\/h1>/);
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
    expect(header).toMatch(/aria-label="Change avatar" class="relative shrink-0 rounded-full /);
    expect(header).not.toContain(WOBBLY);
  });

  it('puts the pencil on a small disc of grained card, not a hand-drawn ring', () => {
    expect(html).toMatch(
      /<span aria-hidden="true" class="[^"]*rounded-full \[background:var\(--paper-grain\),var\(--color-card\)\][^"]*shadow-\[inset_0_0_0_1\.5px_var\(--color-edge\),var\(--shadow-card\)\][^"]*">✏️<\/span>/,
    );
  });

  it('writes the host’s name in their colour, and says the sentence whole to screen readers', () => {
    expect(html).toContain('<span class="sr-only">Waiting for 👑 Mika to start</span>');
    expect(html).toContain(
      '<span aria-hidden="true">Waiting for 👑 <span style="color:#B0307F">Mika</span> to start</span>',
    );
  });

  it('shows who’s here as discs with the count, each named for screen readers', () => {
    expect(html).toContain('Who’s here (3)');
    const row = html.slice(html.indexOf('Who’s here (3)'));
    expect([...row.matchAll(/data-avatar[^>]*>([^<]+)</g)].map((m) => m[1])).toEqual([
      '🚀',
      '🦊',
      '🦊',
    ]);
    expect(row).toContain('<span class="sr-only">Jun (you)</span>');
    expect(row).toContain('<span class="sr-only">👑 Mika</span>');
    // Ana is offline: her avatar is faded, and screen readers hear it.
    expect(row).toMatch(/<li class="opacity-50">[^]*?Ana \(Offline\)/);
  });

  it('has the doodle pad as a canvas card with the card’s shadow, no dashed border', () => {
    expect(html).toMatch(
      /class="[^"]*rounded-input \[background:var\(--paper-grain\),var\(--color-canvas\)\] shadow-\[0_0_0_1px_var\(--color-dot\),var\(--shadow-card\)\]"><canvas role="img"/,
    );
    expect(html).not.toContain('border-dashed');
    expect(html).toContain('<span aria-hidden="true">Your doodle. It stays on your phone.</span>');
  });

  it('makes the doodle’s Undo card stock that presses down', () => {
    expect(html).toMatch(
      /<button type="button" disabled="" class="card-stock [^"]*">↶ Undo<\/button>/,
    );
    expect(html).toMatch(
      /class="card-stock [^"]*not-disabled:active:\[--stock-e:1px\][^"]*">↶ Undo/,
    );
  });

  it('ends with Leave, underlined', () => {
    expect(html).toMatch(/<button type="button" class="[^"]*underline[^"]*">Leave<\/button>/);
  });
});

describe('the host lobby (F88)', () => {
  const html = lobby(view(true, [chip('ana', 'Ana', '#2457B8')]));

  it('has "Room KPRW" as a sentence-case label in soft over "You’re the host 👑"', () => {
    expect(html).toMatch(/<p class="text-base leading-tight text-soft">Room KPRW<\/p>/);
    expect(html).not.toMatch(/uppercase[^"]*">Room/);
    expect(html.indexOf('Room KPRW')).toBeLessThan(html.indexOf('You’re the host 👑'));
  });

  it('lists the players on hairlines, names in their colour, the crown marked', () => {
    const roster = html.slice(html.indexOf('<ul'), html.indexOf('</ul>'));
    const rows = roster.split('<li').slice(1);
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row).toContain('border-b border-dot');
      expect(row).not.toContain('border-dashed');
    }
    // Jun (you, the host) first, then the others in order.
    expect(rows[0]).toContain('<span class="min-w-0 truncate" style="color:#1A7A4A">Jun</span>');
    expect(rows[0]).toContain('(you)');
    expect(rows[0]).toContain('👑');
    expect(rows[1]).toContain('style="color:#B0307F">Mika</span>');
    expect(rows[1]).not.toContain('👑');
    // The crown is named for screen readers.
    expect(rows[0]).toContain('<span role="img" aria-label="Host"');
    // Read-only: Kick and Give crown stay in Change's players list.
    expect(roster).not.toContain('<button');
  });

  it('has a full-width primary card button Start under the roster, then the settings line', () => {
    expect(html).toMatch(
      /<button[^>]*class="card-stock [^"]*card-stock-primary[^"]*w-full[^"]*">Start/,
    );
    expect(html).not.toMatch(new RegExp(SKETCH_BORDER + '[^"]*">Start'));
    expect(html.indexOf('Start game')).toBeGreaterThan(html.indexOf('</ul>'));
    expect(html).toMatch(
      /Classic · 60 s · 2 rounds · \d+ categor(?:y|ies)<\/span><span[^>]*><span aria-hidden="true">·<\/span><button[^>]*underline[^>]*>Change</,
    );
  });

  it('writes "(Offline)" by a player who dropped, fading only the avatar', () => {
    const away = lobby(view(true, [chip('ana', 'Ana', '#2457B8', { connected: false })]));
    expect(away).toMatch(/<span class="opacity-40"><span[^>]*data-avatar/);
    expect(away).toMatch(/style="color:#2457B8">Ana<\/span><span[^>]*>\(Offline\)<\/span>/);
  });

  it('is on the grained sheet, not the lined page', () => {
    expect(html).not.toContain('pl-[62px]');
  });

  it('keeps Kick and Give crown in Change’s players list, now on hairlines too', () => {
    const src = read('../HostPlayerList.tsx');
    expect(src).toContain('border-b border-dot');
    expect(src).not.toContain('border-dashed');
  });
});

describe('the Change avatar dialog (F88)', () => {
  const html = renderToStaticMarkup(
    <ChangeAvatarDialog avatar="🚀" socket={socket} t={t} onSaved={noop} onClose={noop} />,
  );

  it('is a grained sheet torn along its top', () => {
    expect(html).toMatch(/role="dialog"[^>]*><div data-sheet="grain"/);
    expect(html).toContain('torn-top');
    expect(html).not.toContain(PAPER_DOTS);
  });

  it('closes with a card button and offers the avatars as discs', () => {
    expect(html).toMatch(
      /<button type="button" data-variant="primary" class="card-stock [^"]*">Done</,
    );
    const discs = html.match(/aria-label="Avatar [^"]*"[^>]*class="[^"]*rounded-full/g) ?? [];
    expect(discs.length).toBeGreaterThanOrEqual(24);
  });
});

describe('the phone shell (F88)', () => {
  const play = read('../../pages/Play.tsx');

  it('lays the live page as a torn sheet under the 30 px kraft row', () => {
    const live = play.slice(play.indexOf('const lined ='), play.indexOf('function TornPage'));
    expect(live).toContain('className={`${DESK} relative flex h-dvh');
    expect(live).toContain(
      '<div aria-hidden className="shrink-0" style={{ height: TORN_ROW_PX }} />',
    );
    expect(live).toMatch(/<Sheet\s+lined=\{lined\}/);
    // Toasts, the dot, the Host pill and the overlays sit inside the sheet.
    const sheet = live.slice(live.indexOf('<Sheet'), live.indexOf('</Sheet>'));
    for (const part of [
      '<ConnectionDot',
      'youreHostNow',
      'needTwoPlayers',
      '<HostDrawer',
      "t('reconnecting')",
      '<PausedOverlay',
      '<RematchOverlay',
    ])
      expect(sheet, part).toContain(part);
    expect(play).toContain("const lined = (view.phase === 'LOBBY' && !view.host) || guesserPage;");
  });

  it('drops the rings and the hard-shadowed toasts', () => {
    expect(play).not.toMatch(
      anyOf(SPIRAL_RINGS, 'RINGS_ROW_PX', SKETCH_BORDER, PAPER_DOTS, PAPER_RULED),
    );
    expect(play).toContain('shadow-card');
  });

  it('rings the connection dot in ink, on the sheet’s torn top edge', () => {
    const dot = renderToStaticMarkup(<ConnectionDot connection="connected" t={t} />);
    expect(dot).toContain('ring-ink');
    expect(dot).toContain('absolute top-0.5 right-1.5');
    expect(dot).not.toContain('safe-area');
  });

  it('places the drawer’s Host pill by the sheet, not the rings', () => {
    const src = read('./HostDrawer.tsx');
    expect(src).not.toContain('RINGS_ROW_PX');
    expect(src).toContain("'absolute top-2.5 right-1 z-30'");
  });

  it('puts the rotate cover on grained paper', () => {
    const src = read('./DrawerTurn.tsx');
    const cover = src.slice(src.indexOf('export function TurnUpright'));
    expect(cover).toContain('paper-grain absolute inset-0');
    expect(cover).not.toContain(PAPER_DOTS);
  });

  it('shows Leave as an underlined word until it is tapped, then as armed card stock', () => {
    const html = renderToStaticMarkup(<LeaveButton onLeave={noop} inGame={false} t={t} />);
    expect(html).toContain('underline');
    expect(html).not.toContain('card-stock');
    expect(read('./LeaveButton.tsx')).toContain("'card-stock card-stock-armed'");
  });

  it('switches the page to paper: body, colour scheme and theme colour', () => {
    const css = read('../../index.css');
    const body = css.slice(css.indexOf('html,\nbody {'));
    expect(body).toMatch(/background: var\(--color-paper\);\s+color: var\(--color-ink\);/);
    expect(body).toContain('color-scheme: light;');
    expect(read('../../../index.html')).toContain('<meta name="theme-color" content="#F8F5EC" />');
  });

  it('uses only Craft tokens on the restyled surfaces', () => {
    for (const file of [
      '../../pages/Play.tsx',
      './PhoneLobby.tsx',
      './DoodlePad.tsx',
      './LeaveButton.tsx',
      './ChangeAvatar.tsx',
      './ConnectionDot.tsx',
    ]) {
      const src = read(file);
      expect(src, file).not.toMatch(/#[0-9A-Fa-f]{6}\b|white\/\d|text-white|bg-white/);
      expect(src, file).not.toMatch(
        anyOf(
          PAPER_DOTS,
          PAPER_RULED,
          SKETCH_BORDER,
          WOBBLY,
          INDEX_CARD,
          SPIRAL_RINGS,
          SKETCH_BUTTON_CLASS,
          SKETCH_BUTTON,
          INK_SHADOW,
        ),
      );
    }
  });
});
