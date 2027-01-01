import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../../../shared/constants.js';
import type { Phase, PlayerChipView, ScreenView } from '../../../../shared/types.js';
import { t } from '../../lib/copy.js';
import { ScreenStandings } from './ScreenStandings.js';

const chip = (pid: string, score: number, rank: number): PlayerChipView => ({
  pid,
  name: pid,
  color: '#C2410C',
  connected: true,
  crown: false,
  isDrawer: false,
  avatar: '🦊',
  guessed: false,
  turnPoints: 0,
  score,
  rank,
});

function view(phase: Phase): ScreenView {
  return {
    role: 'screen',
    code: 'KPRW',
    phase,
    paused: null,
    rematchInMs: null,
    rematchFirst: null,
    gameNumber: 1,
    settings: { ...DEFAULT_SETTINGS, cycles: 2 },
    // Join order; Bea and Ana tie for first.
    players: [chip('Mika', 100, 3), chip('Ana', 300, 1), chip('Bea', 300, 1), chip('Jun', 0, 4)],
    turn: null,
    host: null,
    feed: [],
    almost: [],
    awards: [],
    gallery: [],
    tonight: null,
    nextDrawer: null,
  };
}

/** The names in the order the markup lists them. */
const order = (html: string) =>
  ['Mika', 'Ana', 'Bea', 'Jun'].sort((a, b) => html.indexOf(`>${a}<`) - html.indexOf(`>${b}<`));

describe('Screen standings (F20)', () => {
  it('lists players in the server’s shared ranks, ties in join order, with two gold medals', () => {
    const html = renderToStaticMarkup(
      <ScreenStandings view={view('FINAL')} layout="landscape" t={t} />,
    );
    expect(order(html)).toEqual(['Ana', 'Bea', 'Mika', 'Jun']);
    expect(html.match(/🥇/g)).toHaveLength(2);
    expect(html).not.toContain('🥈');
    expect(html).toContain('<span aria-hidden="true">🥉</span><span class="sr-only">3.</span>');
    expect(html).toContain('4.');
    expect(html).toContain('Final scores');
  });

  it('titles the scoreboard with the round just done', () => {
    const v = { ...view('SCOREBOARD'), turn: { cycle: 1 } as ScreenView['turn'] };
    const html = renderToStaticMarkup(<ScreenStandings view={v} layout="landscape" t={t} />);
    expect(html).toContain('Round 1 of 2 done');
  });
});

describe('the night’s totals', () => {
  it('stay off the final: it lists this game’s scores only, in both layouts', () => {
    const tonight = [{ pid: 'Cy', name: 'Cy', color: '#3A86FF', total: 2400, rank: 1 }];
    const v = { ...view('FINAL'), gameNumber: 3, tonight };
    for (const layout of ['landscape', 'portrait'] as const) {
      const html = renderToStaticMarkup(<ScreenStandings view={v} layout={layout} t={t} />);
      expect(html).toContain('Final scores');
      expect(html).not.toContain('Tonight');
      expect(html).not.toContain('2,400');
      expect(html).not.toContain('>Cy<');
    }
  });
});

describe('portrait standings (F33)', () => {
  // F66: the scoreboard keeps the ranked list; the final's top three are on the podium.
  const ten = (): ScreenView => ({
    ...view('SCOREBOARD'),
    players: Array.from({ length: 10 }, (_, i) => chip(`P${i}`, 100 - i, i + 1)),
  });

  it('lists ten players in two columns on a landscape Screen', () => {
    const html = renderToStaticMarkup(<ScreenStandings view={ten()} layout="landscape" t={t} />);
    expect(html).toContain('grid-cols-2');
  });

  it('keeps one column in portrait, so names aren’t cut short', () => {
    const html = renderToStaticMarkup(<ScreenStandings view={ten()} layout="portrait" t={t} />);
    expect(html).not.toContain('grid-cols-2');
    expect(html).toContain('>P9<');
  });
});
