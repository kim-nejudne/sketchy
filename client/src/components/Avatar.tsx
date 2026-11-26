import type { PlayerChipView } from '../../../shared/types.js';

/**
 * A player's avatar (F53, Craft disc F86): their emoji on a round grained `card` disc, their colour
 * as an inset ring, under `shadow-card`, so the colour still tells two players with the same emoji
 * apart. Used on every Screen chip and the phone's "Who's here". Hidden from screen readers: the
 * name beside it says who it is.
 */
export function Avatar({
  player,
  size = '1em',
}: {
  player: Pick<PlayerChipView, 'avatar' | 'color'>;
  size?: string;
}) {
  return (
    <span
      aria-hidden
      data-avatar
      className="inline-grid shrink-0 place-items-center rounded-full [background:var(--paper-grain),var(--color-card)] leading-none"
      style={{
        // 2.5, 3 and 4 px at the mockup's 34, 64 and 132 px.
        boxShadow: `inset 0 0 0 calc(2px + ${size} * 0.015) ${player.color}, var(--shadow-card)`,
        width: size,
        height: size,
        fontSize: `calc(${size} * 0.56)`,
      }}
    >
      {player.avatar}
    </span>
  );
}
