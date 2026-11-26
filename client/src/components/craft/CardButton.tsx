import type { ComponentProps } from 'react';

/**
 * `primary` pear card stock, `ghost` cream card, `armed` brick red: a two-tap control waiting for
 * its second tap ("Tap again to rematch", F61), unlike either resting look.
 */
export type CardVariant = 'primary' | 'ghost' | 'armed';
const VARIANTS: Record<CardVariant, string> = {
  primary: 'card-stock-primary text-ink',
  ghost: 'text-ink',
  armed: 'card-stock-armed',
};

/** `true`: full width at 60 px and 28 px type; `tall`: the same at 64 px (the Host sheet's Rematch). */
const SIZES = {
  false: 'min-h-12 min-w-12 text-[22px]',
  true: 'min-h-[60px] w-full text-[28px]',
  tall: 'min-h-16 w-full text-[28px]',
} as const;

/**
 * Card stock that presses like a card button, for a control that is `aria-disabled` rather than
 * `disabled` (the feed toggle, Kick, Give crown): add the variant and size.
 */
export const CARD_PRESS =
  'card-stock transition-[translate,box-shadow] duration-120 ease-snap active:[--stock-e:1px] motion-safe:active:translate-y-[3px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pen';

/**
 * The card button's classes, for a `<button>` that can't be a `CardButton`. The same variants and
 * sizes as the sketch button's, so callers swap the import. A press flattens the 4 px edge to 1 px
 * always, and moves the card down 3 px only under `motion-safe`; no spring.
 */
export function cardButtonClass(
  variant: CardVariant = 'primary',
  full: boolean | 'tall' = false,
): string {
  return `card-stock inline-flex items-center justify-center gap-1.5 px-5 py-1 font-hand leading-tight font-normal transition-[translate,box-shadow] duration-120 ease-snap not-disabled:active:[--stock-e:1px] motion-safe:not-disabled:active:translate-y-[3px] not-disabled:hover:brightness-[.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pen disabled:opacity-50 ${
    VARIANTS[variant]
  } ${SIZES[String(full) as keyof typeof SIZES]}`;
}

/**
 * The card button (Craft primitives): card stock with a visible edge that presses down, Patrick
 * Hand at 22 px, at least 48 px tall. `primary` is pear, `ghost` cream card; `full` fills the width
 * at 60 px and 28 px type. Keyboard focus gets a 3 px `pen` outline.
 */
export function CardButton({
  variant = 'primary',
  full = false,
  className = '',
  type = 'button',
  ...rest
}: {
  variant?: CardVariant;
  full?: boolean | 'tall';
} & ComponentProps<'button'>) {
  return (
    <button
      type={type}
      data-variant={variant}
      className={`${cardButtonClass(variant, full)} ${className}`.trim()}
      {...rest}
    />
  );
}
