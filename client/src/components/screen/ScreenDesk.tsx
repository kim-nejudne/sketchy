import type { CSSProperties, ReactNode } from 'react';
import type { PlayerChipView } from '../../../../shared/types.js';
import type { ScreenLayout } from '../../lib/screen.js';
import { KraftTape } from '../craft/KraftTape.js';
import { Sheet } from '../craft/Sheet.js';
import { PlayerTabs, portraitTabsHeight } from './PlayerChip.js';

/** The desk showing round the book. */
const EDGE = '3vmin';
/** The room under the book for the code strip. */
const CODE_ROOM = 'max(8vmin, 2.5rem)';
/**
 * How wide the landscape tabs are, and so the room right of the book (they overlap it by EDGE).
 * Wider than the mockup's 150 px (21 vmin), so a name keeps about 11 letters at 3.6 vmin.
 */
const TAB_COLUMN = '28vmin';
/** The gap between the portrait tabs and the code strip under them. */
const TAB_LIFT = '0.8vmin';
/** How far the portrait tabs tuck under the book's bottom edge. */
const TAB_TUCK = '2vmin';

/** The gap between the landscape pages, where the sugar-paper mat shows. */
const GUTTER = '4.7vmin';
/**
 * The least a turn's right page keeps (the clock, blanks, drawer line and feed) when the square
 * page would take more: a 4:3 Screen gives the drawing a little less than its full height.
 */
export const RIGHT_PAGE_MIN = '31vmin';
/**
 * The Screen's frame (Craft table look, F92): torn sheets on the kraft `desk`. Landscape is a
 * spread, the `left` sheet, the `sugar` mat showing in the gap and the `right` sheet; portrait
 * stacks sheet, mat, sheet. `single` is one sheet. The players stand as card tags outside the
 * right sheet's edge (landscape) or along the bottom (portrait), and the room code sits on a
 * strip of kraft tape under the sheets (`code: null` hides the strip, as during FINAL's gallery).
 * Every size is in vmin, so a TV, a laptop and a tablet see the same table.
 */
export function ScreenDesk({
  layout,
  left,
  right,
  single,
  code,
  players,
  turn = false,
  square = false,
  overlay,
  onSelectPlayer,
}: {
  layout: ScreenLayout;
  left?: ReactNode;
  right?: ReactNode;
  /** One page instead of the spread. */
  single?: ReactNode;
  code: string | null;
  /** Index tabs, in turn order; none while omitted. */
  players?: PlayerChipView[];
  /** During a turn the tabs show ✏️ and "✓ +270" (F64). */
  turn?: boolean;
  /**
   * Landscape spread whose left page is the largest square that fits (the turn, F64): the book's
   * height, or less where the right page would drop under `RIGHT_PAGE_MIN`.
   */
  square?: boolean;
  /** Over the whole desk, tabs included (the turn's bubbles and reactions). */
  overlay?: ReactNode;
  onSelectPlayer?: (pid: string) => void;
}) {
  const portrait = layout === 'portrait';
  const spread = single === undefined;
  const tabs = players && players.length > 0 ? players : null;
  const below = code === null ? EDGE : CODE_ROOM;
  const desk: CSSProperties = portrait
    ? {
        padding: `${EDGE} ${EDGE} ${tabs ? `calc(${below} + ${TAB_LIFT} + ${portraitTabsHeight(tabs.length)} - ${TAB_TUCK})` : below}`,
      }
    : { padding: `${EDGE} ${tabs ? TAB_COLUMN : EDGE} ${below} ${EDGE}` };
  const squareSpread = square && spread && !portrait;
  // The spread's size, from the container round it (`cqw`/`cqh`).
  const columns: CSSProperties | undefined = squareSpread
    ? {
        gridTemplateColumns: `min(100cqh, calc(100cqw - ${GUTTER} - ${RIGHT_PAGE_MIN})) ${GUTTER} minmax(0, 1fr)`,
      }
    : undefined;
  return (
    <div data-desk={layout} className="relative size-full" style={desk}>
      {/* A size container, so a square page can be sized from the book's height. */}
      <div className="size-full [container-type:size]">
        <div
          data-book
          className={`relative z-[1] size-full text-ink ${
            spread
              ? `grid${portrait ? ' grid-rows-[auto_4.2vmin_minmax(0,1fr)]' : squareSpread ? '' : ' grid-cols-[minmax(0,1.1fr)_4.7vmin_minmax(0,1fr)]'}`
              : ''
          }`}
          style={columns}
        >
          {spread ? (
            <>
              <Page side="left">{left}</Page>
              <Mat layout={layout} />
              {/* Clear of the tabs that stand over the right sheet's edge. */}
              <Page
                side="right"
                className={
                  tabs && !portrait ? (squareSpread ? 'pr-[5vmin] pl-[2.5vmin]' : 'pr-[6vmin]') : ''
                }
              >
                {right}
              </Page>
            </>
          ) : (
            <Page>{single}</Page>
          )}
        </div>
      </div>
      {tabs && (
        <PlayerTabs
          players={tabs}
          layout={layout}
          turn={turn}
          {...(onSelectPlayer ? { onSelect: onSelectPlayer } : {})}
          className="absolute z-[2]"
          style={
            portrait
              ? {
                  left: EDGE,
                  right: EDGE,
                  bottom: `calc(${below} + ${TAB_LIFT})`,
                  height: portraitTabsHeight(tabs.length),
                }
              : { right: EDGE, width: TAB_COLUMN, top: '8vmin', bottom: `calc(${below} + 1vmin)` }
          }
        />
      )}
      {code !== null && <CodeStrip code={code} layout={layout} />}
      {overlay}
    </div>
  );
}

/**
 * One torn sheet. Its content scrolls rather than clips if a small portrait phone, used as the
 * Screen, runs out of height; at 16:9, 4:3 and 3:4 nothing scrolls.
 */
function Page({
  side,
  className = '',
  children,
}: {
  side?: 'left' | 'right';
  className?: string;
  children: ReactNode;
}) {
  return (
    <Sheet data-page={side} className="size-full min-h-0 min-w-0">
      <div
        className={`relative size-full overflow-y-auto overscroll-contain p-[3vmin] ${className}`.trim()}
      >
        {children}
      </div>
    </Sheet>
  );
}

/**
 * The sugar-paper mat showing between the sheets: grained `sugar` with `shadow-card`, inset from
 * the sheets' ends, down the gap in landscape and across it in portrait. Decoration only.
 */
function Mat({ layout }: { layout: ScreenLayout }) {
  return (
    <div
      aria-hidden
      data-mat={layout === 'portrait' ? 'row' : 'column'}
      className={`pointer-events-none rounded-[0.8vmin] [background:var(--paper-grain),var(--paper-fibre),var(--color-sugar)] shadow-card ${
        layout === 'portrait' ? 'mx-[2.5vmin]' : 'my-[2.5vmin]'
      }`}
    />
  );
}

/**
 * The room code on a strip of kraft tape, centred under the sheets: the address and the code in
 * Nunito. Portrait leads with the code and lets the address run out ("KPRW · sketchy.kimn…"), so
 * the code is never the part cut off.
 */
function CodeStrip({ code, layout }: { code: string; layout: ScreenLayout }) {
  // Rendered to markup in tests, where there is no window.
  const host = typeof window === 'undefined' ? '' : window.location.host;
  const strong = <strong className="font-black tracking-[0.12em]">{code}</strong>;
  return (
    <footer
      data-code-strip
      className="absolute bottom-[max(1.6vmin,6px)] left-1/2 z-[2] flex h-[max(5vmin,28px)] max-w-[94%] -translate-x-1/2 items-center px-[3.6vmin]"
    >
      <KraftTape place="wide" />
      <span className="relative z-[4] truncate font-num text-[max(2.8vmin,14px)] font-black text-ink">
        {layout === 'portrait' ? (
          <>
            {strong} · {host}
          </>
        ) : (
          <>
            {host} · {strong}
          </>
        )}
      </span>
    </footer>
  );
}
