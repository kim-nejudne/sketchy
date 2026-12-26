import { describe, expect, it } from 'vitest';
import {
  createPadGesture,
  FULL_VIEW,
  PAD_ZOOM_MAX,
  padToDrawing,
  PINCH_SLOP_PX,
  PINCH_WITHIN_MS,
  pinchView,
  settleView,
  type Point,
} from './padZoom.js';

/** Two fingers level with each other, `apart` of the pad's side from one to the other. */
const fingers = (x: number, y: number, apart: number): [Point, Point] => [
  { x: x - apart / 2, y },
  { x: x + apart / 2, y },
];

describe('pinchView', () => {
  it('zooms around the fingers: what was between them stays between them', () => {
    const view = pinchView(FULL_VIEW, fingers(0.25, 0.5, 0.2), fingers(0.25, 0.5, 0.4));
    expect(view.scale).toBeCloseTo(2);
    const [x, y] = padToDrawing(view, 0.25, 0.5);
    expect(x).toBeCloseTo(0.25);
    expect(y).toBeCloseTo(0.5);
  });

  it('two fingers moving together move the view', () => {
    const start = { scale: 2, x: 0.25, y: 0.25 };
    const view = pinchView(start, fingers(0.5, 0.5, 0.2), fingers(0.3, 0.6, 0.2));
    expect(view.scale).toBeCloseTo(2);
    expect(view.x).toBeCloseTo(0.35);
    expect(view.y).toBeCloseTo(0.2);
  });

  it('stays between the whole drawing and the closest zoom, and never leaves the drawing', () => {
    const close = pinchView(FULL_VIEW, fingers(0.95, 0.95, 0.05), fingers(0.1, 0.1, 0.9));
    expect(close.scale).toBe(PAD_ZOOM_MAX);
    expect(close.x).toBeCloseTo(1 - 1 / PAD_ZOOM_MAX);
    expect(close.y).toBeCloseTo(1 - 1 / PAD_ZOOM_MAX);
    expect(pinchView(close, fingers(0.5, 0.5, 0.9), fingers(0.2, 0.9, 0.1))).toEqual(FULL_VIEW);
  });

  it('copes with two fingers on the same spot', () => {
    const view = pinchView(FULL_VIEW, fingers(0.5, 0.5, 0), fingers(0.5, 0.5, 0.5));
    expect(view.scale).toBe(PAD_ZOOM_MAX);
    expect(Number.isFinite(view.x)).toBe(true);
  });
});

describe('padToDrawing', () => {
  it('is the same place on the whole drawing, and holds a finger past the edge to the view', () => {
    expect(padToDrawing(FULL_VIEW, 0.3, 0.7)).toEqual([0.3, 0.7]);
    expect(padToDrawing({ scale: 2, x: 0.25, y: 0.5 }, 1.4, -0.2)).toEqual([0.75, 0.5]);
  });
});

describe('settleView', () => {
  it('goes back to the whole drawing when nearly there, and otherwise stays', () => {
    expect(settleView({ scale: 1.1, x: 0.05, y: 0 })).toBe(FULL_VIEW);
    const zoomed = { scale: 1.6, x: 0.2, y: 0.1 };
    expect(settleView(zoomed)).toBe(zoomed);
  });
});

describe('createPadGesture', () => {
  it('two fingers landing together pinch, and the one left over does nothing', () => {
    const g = createPadGesture();
    expect(g.down(1, 100, 100, 0)).toBe('draw');
    expect(g.move(1, 104, 100)).toBe('draw');
    expect(g.down(2, 200, 100, PINCH_WITHIN_MS)).toBe('pinch');
    expect(g.fingers()).toEqual([
      { x: 104, y: 100 },
      { x: 200, y: 100 },
    ]);
    expect(g.move(2, 220, 100)).toBe('pinch');
    expect(g.fingers()![1]).toEqual({ x: 220, y: 100 });
    expect(g.up(1)).toBe('pinch');
    expect(g.fingers()).toBeNull();
    expect(g.move(2, 230, 100)).toBe('ignore');
    expect(g.up(2)).toBe('ignore');
    expect(g.down(3, 50, 50, 900)).toBe('draw');
  });

  it('ignores a second finger or a palm that lands later, and the line goes on', () => {
    const g = createPadGesture();
    g.down(1, 100, 100, 0);
    expect(g.down(2, 200, 100, PINCH_WITHIN_MS + 1)).toBe('ignore');
    expect(g.move(2, 210, 100)).toBe('ignore');
    expect(g.up(2)).toBe('ignore');
    expect(g.move(1, 140, 100)).toBe('draw');
    expect(g.up(1)).toBe('draw');
  });

  it('a line already under way is not a pinch, even one that came back to its start', () => {
    const g = createPadGesture();
    g.down(1, 100, 100, 0);
    g.move(1, 100 + PINCH_SLOP_PX + 1, 100);
    g.move(1, 100, 100);
    expect(g.down(2, 200, 100, 50)).toBe('ignore');
  });

  it('ignores a third finger during a pinch', () => {
    const g = createPadGesture();
    g.down(1, 0, 0, 0);
    g.down(2, 50, 0, 20);
    expect(g.down(3, 90, 0, 30)).toBe('ignore');
    expect(g.up(3)).toBe('ignore');
    expect(g.move(1, 5, 0)).toBe('pinch');
  });

  it('after a drop the fingers still down do nothing', () => {
    const g = createPadGesture();
    g.down(1, 0, 0, 0);
    g.drop();
    expect(g.move(1, 10, 0)).toBe('ignore');
    expect(g.up(1)).toBe('ignore');
  });
});
