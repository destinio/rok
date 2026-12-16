import { describe, expect, it } from 'vitest';
import { allSquares, boxEdges, RING_COLORS, ringColor, squareXY, toggleRing } from './boardMarks';

describe('squareXY', () => {
  it('maps squares for both orientations', () => {
    expect(squareXY('a1', 'white')).toEqual({ x: 0, y: 7 });
    expect(squareXY('h8', 'white')).toEqual({ x: 7, y: 0 });
    expect(squareXY('a1', 'black')).toEqual({ x: 7, y: 0 });
    expect(squareXY('e4', 'black')).toEqual({ x: 3, y: 3 });
    expect(squareXY('i1', 'white')).toBeNull();
    expect(squareXY('a9', 'white')).toBeNull();
  });
});

describe('boxEdges', () => {
  it('outlines one square with four edges', () => {
    expect(boxEdges(['a8'], 'white')).toHaveLength(4);
  });

  it('drops the inner edges of a block', () => {
    // A 2x2 block has a perimeter of 8 unit edges.
    expect(boxEdges(['a8', 'b8', 'a7', 'b7'], 'white')).toHaveLength(8);
    // An L of three squares has 8 too.
    expect(boxEdges(['a1', 'b1', 'a2'], 'white')).toHaveLength(8);
  });

  it('ignores bad squares and duplicates', () => {
    expect(boxEdges(['zz', 'a8', 'a8'], 'white')).toHaveLength(4);
  });
});

describe('allSquares', () => {
  it('lists 64 distinct cells', () => {
    const all = allSquares('white');
    expect(all).toHaveLength(64);
    expect(new Set(all.map((s) => `${s.x},${s.y}`)).size).toBe(64);
  });
});

describe('toggleRing', () => {
  it('rings a square, then clears it with the same color', () => {
    const one = toggleRing({}, 'e4', RING_COLORS.default);
    expect(one).toEqual({ e4: RING_COLORS.default });
    expect(toggleRing(one, 'e4', RING_COLORS.default)).toEqual({});
  });

  it('recolors a ringed square and leaves the others alone', () => {
    const rings = { e4: RING_COLORS.default, d5: RING_COLORS.shift };
    expect(toggleRing(rings, 'e4', RING_COLORS.ctrl)).toEqual({ e4: RING_COLORS.ctrl, d5: RING_COLORS.shift });
    expect(rings.e4).toBe(RING_COLORS.default);
  });
});

describe('ringColor', () => {
  const none = { shiftKey: false, ctrlKey: false, altKey: false, metaKey: false };
  it('picks the color by the key held, like arrows', () => {
    expect(ringColor(none)).toBe(RING_COLORS.default);
    expect(ringColor({ ...none, shiftKey: true })).toBe(RING_COLORS.shift);
    expect(ringColor({ ...none, ctrlKey: true })).toBe(RING_COLORS.ctrl);
    expect(ringColor({ ...none, metaKey: true })).toBe(RING_COLORS.meta);
    expect(ringColor({ ...none, altKey: true, shiftKey: true })).toBe(RING_COLORS.alt);
  });
});
