// Emoji avatars (F53), which replace F27's doodle avatars: every chip shows the player's emoji, on
// a card disc ringed in their colour (F86), on the Screen and the phone alike.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlayerChipView } from '../../../shared/types.js';
import { Avatar } from './Avatar.js';
import { IndexTab } from './screen/PlayerChip.js';
import { WOBBLY } from '../retiredSketch.js';

const chip: PlayerChipView = {
  pid: 'mika',
  name: 'Mika',
  color: '#C2410C',
  avatar: '🐙',
  connected: true,
  crown: false,
  isDrawer: false,
  guessed: false,
  turnPoints: 0,
  score: null,
  rank: null,
};

describe('the avatar', () => {
  it('is the emoji on a round grained card disc, ringed in the player’s colour, sized as asked', () => {
    const html = renderToStaticMarkup(<Avatar player={chip} size="2em" />);
    expect(html).toContain('>🐙</span>');
    expect(html).toContain('rounded-full');
    expect(html).toContain('[background:var(--paper-grain),var(--color-card)]');
    expect(html).not.toContain(WOBBLY);
    expect(html).toContain(
      'box-shadow:inset 0 0 0 calc(2px + 2em * 0.015) #C2410C, var(--shadow-card)',
    );
    expect(html).not.toContain('background:#C2410C');
    expect(html).toContain('width:2em');
    expect(html).toContain('aria-hidden');
  });

  it('thickens the ring with the disc (2.5, 3 and 4 px at 34, 64 and 132 px)', () => {
    for (const size of ['34px', '64px', '132px', '9vmin']) {
      const html = renderToStaticMarkup(<Avatar player={chip} size={size} />);
      expect(html).toContain(`inset 0 0 0 calc(2px + ${size} * 0.015)`);
      expect(html).toContain(`font-size:calc(${size} * 0.56)`);
    }
    // The ring at the mockup's three sizes, within a quarter pixel.
    for (const [px, ring] of [
      [34, 2.5],
      [64, 3],
      [132, 4],
    ] as const) {
      expect(Math.abs(2 + px * 0.015 - ring)).toBeLessThan(0.25);
    }
  });

  it('shows on the Screen’s index tab beside the name (the lobby chip until F62)', () => {
    const html = renderToStaticMarkup(
      <ul>
        <IndexTab player={chip} layout="landscape" />
      </ul>,
    );
    expect(html).toContain('>🐙</span>');
    expect(html).toContain('Mika');
    expect(html).not.toContain('<canvas');
  });
});
