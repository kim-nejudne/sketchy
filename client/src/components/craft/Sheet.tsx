import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/** The desk row above a phone's torn sheet: the height the sketchbook's rings used (`RINGS_ROW_PX`). */
export const TORN_ROW_PX = 30;

/** The kraft desk the sheets lie on: grain and fibre over `desk` (the mockup's page background). */
export const DESK = '[background:var(--paper-grain),var(--paper-fibre),var(--color-desk)]';

/**
 * A sheet torn from the pad (Craft primitives): grained `paper` (or `lined` paper) torn along its
 * top, with the pale `fringe` core 2 px proud under the tear, the other edges cut straight with an
 * 8 px radius, under the soft paper shadow (a filter, so it follows the tear). The paper sits
 * behind the children (`isolate`), so the sheet lays out its children like any `div`.
 */
export function Sheet({
  lined = false,
  className = '',
  children,
  ...rest
}: { lined?: boolean } & ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-sheet={lined ? 'lined' : 'grain'}
      className={`relative isolate text-ink ${className}`.trim()}
      {...rest}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 paper-shadow">
        <i className="torn-top absolute inset-x-0 -top-0.5 bottom-0 rounded-b-lg bg-fringe [--torn:var(--tear-2)]" />
        <i
          className={`torn-top absolute inset-0 rounded-b-lg ${lined ? 'paper-lined' : 'paper-grain'}`}
        />
      </div>
      {children}
    </div>
  );
}

/**
 * A full-page sheet (Settings, Add your own words, F93): a torn `Sheet` covering the lobby it was
 * opened from. The dialog inside it scrolls (`FULL_SHEET`), so the tear's mask never sits on a
 * scroller (iOS Safari repaints masked scrollers badly).
 */
export function FullSheet({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-20">
      <Sheet className="h-full">{children}</Sheet>
    </div>
  );
}
