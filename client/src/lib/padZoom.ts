// The drawer's pinch zoom (Canvas and drawing tools, Pinch zoom): where the pad looks at the
// drawing, and which fingers draw, pinch or are ignored. Pure, so the pad only wires up the DOM.
// The zoom is this phone's view alone: strokes stay on the grid, and the Screen always shows the
// whole drawing.

/** The closest zoom: a third of the drawing's width fills the pad. */
export const PAD_ZOOM_MAX = 3;
/** A pinch that ends nearer the whole drawing than this goes back to it. */
export const PAD_ZOOM_SNAP = 1.15;
/** A second finger this soon after the first makes a pinch; later it is a palm, and ignored. */
export const PINCH_WITHIN_MS = 150;
/** …and only while the first finger is this close to where it landed, in CSS px. */
export const PINCH_SLOP_PX = 24;

/** The part of the drawing on the pad: its top-left corner as fractions of the drawing's side. */
export interface PadView {
  scale: number;
  x: number;
  y: number;
}

export const FULL_VIEW: PadView = { scale: 1, x: 0, y: 0 };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** A place on the pad (fractions of its side) as a place on the drawing. Stays on what is in view. */
export function padToDrawing(view: PadView, fx: number, fy: number): [number, number] {
  return [view.x + clamp(fx, 0, 1) / view.scale, view.y + clamp(fy, 0, 1) / view.scale];
}

export interface Point {
  x: number;
  y: number;
}

/**
 * The view once two fingers went from `from` to `to` (fractions of the pad's side), starting at
 * `start`: what was between them stays between them, so one gesture zooms and moves. Held to
 * 1–`PAD_ZOOM_MAX` and to the drawing's edges.
 */
export function pinchView(
  start: PadView,
  from: readonly [Point, Point],
  to: readonly [Point, Point],
): PadView {
  const apart = ([a, b]: readonly [Point, Point]) => Math.hypot(a.x - b.x, a.y - b.y);
  // Two fingers on the same spot would divide by zero.
  const grew = apart(to) / Math.max(apart(from), 0.01);
  const scale = clamp(start.scale * grew, 1, PAD_ZOOM_MAX);
  const corner = (axis: 'x' | 'y') => {
    const held = start[axis] + (from[0][axis] + from[1][axis]) / 2 / start.scale;
    return clamp(held - (to[0][axis] + to[1][axis]) / 2 / scale, 0, 1 - 1 / scale);
  };
  return { scale, x: corner('x'), y: corner('y') };
}

/** The view when the fingers lift: the whole drawing if it is nearly that. */
export function settleView(view: PadView): PadView {
  return view.scale < PAD_ZOOM_SNAP ? FULL_VIEW : view;
}

/** What a finger on the pad is doing. */
export type PadTouch = 'draw' | 'pinch' | 'ignore';

export interface PadGesture {
  /** `pinch` also means the stroke the first finger began was never meant: take it back. */
  down(id: number, x: number, y: number, at: number): PadTouch;
  move(id: number, x: number, y: number): PadTouch;
  /** What lifting this finger ended. */
  up(id: number): PadTouch;
  /** The stroke or pinch in hand is over (a pause, Undo): its fingers do nothing until they lift. */
  drop(): void;
  /** The two pinching fingers, in the order they landed. */
  fingers(): [Point, Point] | null;
}

/**
 * The first finger draws. A second one makes it a pinch if it lands within `PINCH_WITHIN_MS`, with
 * the first still within `PINCH_SLOP_PX` of its start; otherwise it is ignored until it lifts, so
 * a palm never ends a line. Once a pinch loses a finger, the one left does nothing.
 */
export function createPadGesture(): PadGesture {
  let first: { id: number; at: number; from: Point; now: Point; strayed: boolean } | null = null;
  let pinch: Map<number, Point> | null = null;
  return {
    down(id, x, y, at) {
      if (pinch) return 'ignore';
      if (!first) {
        // A finger left over from a pinch or a palm: this one may still draw.
        first = { id, at, from: { x, y }, now: { x, y }, strayed: false };
        return 'draw';
      }
      if (first.strayed || at - first.at > PINCH_WITHIN_MS) return 'ignore';
      pinch = new Map([
        [first.id, first.now],
        [id, { x, y }],
      ]);
      first = null;
      return 'pinch';
    },
    move(id, x, y) {
      if (pinch?.has(id)) {
        pinch.set(id, { x, y });
        return 'pinch';
      }
      if (first?.id !== id) return 'ignore';
      first.now = { x, y };
      if (Math.hypot(x - first.from.x, y - first.from.y) > PINCH_SLOP_PX) first.strayed = true;
      return 'draw';
    },
    up(id) {
      if (pinch?.has(id)) {
        pinch = null;
        return 'pinch';
      }
      if (first?.id !== id) return 'ignore';
      first = null;
      return 'draw';
    },
    drop() {
      first = null;
      pinch = null;
    },
    fingers: () => (pinch ? ([...pinch.values()] as [Point, Point]) : null),
  };
}
