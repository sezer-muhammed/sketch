import { describe, expect, it } from 'vitest';
import { snapToInch, aabbIntersect, rotateSize } from './geometry';

describe('geometry utils', () => {
  it('snapToInch rounds to nearest inch', () => {
    expect(snapToInch(0.4)).toBe(0);
    expect(snapToInch(0.6)).toBe(1);
    expect(snapToInch(12.49)).toBe(12);
    expect(snapToInch(12.5)).toBe(13);
  });

  it('aabbIntersect basic', () => {
    expect(aabbIntersect({ x: 0, y: 0, w: 10, d: 10 }, { x: 9, y: 9, w: 10, d: 10 })).toBe(true);
    expect(aabbIntersect({ x: 0, y: 0, w: 10, d: 10 }, { x: 10, y: 10, w: 10, d: 10 })).toBe(false);
  });

  it('rotateSize swaps width/depth at 90deg', () => {
    expect(rotateSize({ width: 24, depth: 30 }, 0)).toEqual({ width: 24, depth: 30 });
    expect(rotateSize({ width: 24, depth: 30 }, 90)).toEqual({ width: 30, depth: 24 });
  });
});
