import { CARD_PRESS, cardButtonClass, type CardVariant } from './CardButton.js';

/**
 * The host's sheets (F93): Settings, Add your own words and the players dialog, on the token
 * Screen and the crown phone. Each is a grained sheet with card buttons and card-stock inputs;
 * sizes are in vmin with px floors, so a TV, a tablet and a 360 px phone read the same sheet.
 */

/** The full-page sheet's dialog (inside `FullSheet`): it fills the torn sheet and scrolls. */
export const FULL_SHEET = 'h-full overflow-y-auto overscroll-contain text-ink';

/** The sheet's heading: Patrick Hand (no bold), as the logo, without the sketchbook's pen underline. */
export const SHEET_TITLE = 'min-w-0 leading-tight font-normal';

/** A card button at the sheet's size (Done, Add words, Close, Clear all), with a 44 px floor. */
export const sheetButton = (variant: CardVariant) =>
  `${cardButtonClass(variant)} min-h-11! shrink-0 px-[3vmin]! text-[max(3.2vmin,18px)]! aria-disabled:opacity-70`;

/**
 * One choice among a setting's values: cream card stock that presses; the room's value (pressed)
 * is pear, as on the Host sheet's feed toggle.
 */
export const OPTION = `${CARD_PRESS} mb-1 min-h-11 min-w-11 px-[2vmin] py-[0.8vmin] text-ink aria-pressed:card-stock-primary aria-disabled:opacity-60`;

/** A card-stock input: the join form's field (`card`, 1.5 px `soft` outline, `pen` caret and ring). */
export const CARD_INPUT =
  'w-full rounded-input bg-card px-[2vmin] py-[1vmin] text-ink shadow-[inset_0_0_0_1.5px_var(--color-soft)] caret-pen focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pen';
