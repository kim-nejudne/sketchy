import { describe, expect, it } from 'vitest';
import { claimsTouch } from './useDrawLock.js';

describe('claimsTouch', () => {
  it('takes two fingers anywhere, and the first finger only on a drawing', () => {
    expect(claimsTouch(2, false, false)).toBe(true);
    expect(claimsTouch(1, true, false)).toBe(true);
    // One finger elsewhere still scrolls and taps.
    expect(claimsTouch(1, false, false)).toBe(false);
  });

  it('leaves the pinch to the browser on a page already zoomed, so there is a way back', () => {
    expect(claimsTouch(2, true, true)).toBe(false);
    expect(claimsTouch(2, false, true)).toBe(false);
  });
});
