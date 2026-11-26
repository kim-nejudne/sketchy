import type { ReactNode } from 'react';

/**
 * A coral sticker (Craft primitives; the stamp's props): a pill of `coral` with grain, a number in
 * Nunito 900 in `ink`, an optional Patrick Hand caption under it ("+270" / "this turn"), and
 * `shadow-card`. The shape tilts −4°; its figures are turned back level, like all gameplay text.
 * `big` is the results' sticker (44 px); the default is 30 px.
 */
export function Sticker({
  value,
  caption,
  big = false,
  className = '',
}: {
  value: ReactNode;
  caption?: ReactNode;
  big?: boolean;
  className?: string;
}) {
  return (
    <span
      data-sticker
      className={`inline-grid -rotate-4 content-center justify-items-center rounded-full [background:var(--paper-grain),var(--color-coral)] font-num leading-none font-black text-ink tabular-nums shadow-card *:rotate-4 ${
        big ? 'px-7 py-4 text-[44px]' : 'px-[22px] py-3 text-[30px]'
      } ${className}`.trim()}
    >
      <span>{value}</span>
      {caption != null && (
        <small className="mt-0.5 font-hand text-[15px] font-normal">{caption}</small>
      )}
    </span>
  );
}
