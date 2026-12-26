import { useEffect } from 'react';

const LOCKED_VIEWPORT =
  'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';

const NOT_PASSIVE = { passive: false } as const;

/** Whether the browser has the page zoomed in already, from a pinch before the lock. */
export const pageZoomed = () => (globalThis.visualViewport?.scale ?? 1) > 1.01;

const preventGesture = (e: Event) => {
  if (!pageZoomed()) e.preventDefault();
};

/**
 * Whether a touch is the page's own, so the browser must not zoom with it: two fingers anywhere,
 * or the first one on a drawing. A phone that forces zoom on (an Android accessibility setting)
 * ignores the viewport lock and `touch-action`, and once a line is under way it no longer lets a
 * page cancel the pinch, so the drawing claims its touch from the first finger. A page that is
 * zoomed already keeps the browser's pinch: it is the only way back out.
 */
export function claimsTouch(fingers: number, onDrawing: boolean, zoomed: boolean): boolean {
  return !zoomed && (fingers > 1 || onDrawing);
}

const claimTouch = (e: TouchEvent) => {
  const onDrawing = e.target instanceof HTMLCanvasElement;
  if (e.cancelable && claimsTouch(e.touches.length, onDrawing, pageZoomed())) e.preventDefault();
};

/**
 * While `active`, a pinch never zooms the page (Canvas and drawing tools, Stopping scroll and
 * zoom): locks the viewport scale, and cancels multi-touch and iOS Safari's gesture events, which
 * Safari honours where it ignores `user-scalable=no`. One finger still scrolls and taps. Restored
 * on unmount.
 */
export function useZoomLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const viewport = meta?.content ?? null;
    if (meta) meta.content = LOCKED_VIEWPORT;

    document.addEventListener('gesturestart', preventGesture, NOT_PASSIVE);
    document.addEventListener('gesturechange', preventGesture, NOT_PASSIVE);
    document.addEventListener('touchstart', claimTouch, NOT_PASSIVE);
    document.addEventListener('touchmove', claimTouch, NOT_PASSIVE);

    return () => {
      if (meta && viewport !== null) meta.content = viewport;
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('touchstart', claimTouch);
      document.removeEventListener('touchmove', claimTouch);
    };
  }, [active]);
}

/**
 * While the draw pad shows: the zoom lock, and no scroll, pull-to-refresh or rubber-banding. Pins
 * the body (`position: fixed; inset: 0; overflow: hidden`). Restored on unmount.
 */
export function useDrawLock(active: boolean): void {
  useZoomLock(active);
  useEffect(() => {
    if (!active) return;
    const body = document.body;
    const before = {
      position: body.style.position,
      inset: body.style.inset,
      overflow: body.style.overflow,
    };
    body.style.position = 'fixed';
    body.style.inset = '0';
    body.style.overflow = 'hidden';
    return () => {
      Object.assign(body.style, before);
    };
  }, [active]);
}
