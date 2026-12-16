import { describe, expect, it } from 'vitest';
import {
  allSquares,
  boxEdges,
  HIGHLIGHT_COLORS,
  HIGHLIGHT_STYLES,
  highlightColor,
  highlightShadow,
  squareXY,
  toggleHighlight,
} from './boardMarks';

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

describe('toggleHighlight', () => {
  it('highlights a square, then clears it with the same color', () => {
    const one = toggleHighlight({}, 'e4', HIGHLIGHT_COLORS.default);
    expect(one).toEqual({ e4: HIGHLIGHT_COLORS.default });
    expect(toggleHighlight(one, 'e4', HIGHLIGHT_COLORS.default)).toEqual({});
  });

  it('recolors a highlighted square and leaves the others alone', () => {
    const highlights = { e4: HIGHLIGHT_COLORS.default, d5: HIGHLIGHT_COLORS.shift };
    expect(toggleHighlight(highlights, 'e4', HIGHLIGHT_COLORS.ctrl)).toEqual({ e4: HIGHLIGHT_COLORS.ctrl, d5: HIGHLIGHT_COLORS.shift });
    expect(highlights.e4).toBe(HIGHLIGHT_COLORS.default);
  });
});

describe('highlightColor', () => {
  const none = { shiftKey: false, ctrlKey: false, altKey: false, metaKey: false };
  it('picks the color by the key held, like arrows', () => {
    expect(highlightColor(none)).toBe(HIGHLIGHT_COLORS.default);
    expect(highlightColor({ ...none, shiftKey: true })).toBe(HIGHLIGHT_COLORS.shift);
    expect(highlightColor({ ...none, ctrlKey: true })).toBe(HIGHLIGHT_COLORS.ctrl);
    expect(highlightColor({ ...none, metaKey: true })).toBe(HIGHLIGHT_COLORS.meta);
    expect(highlightColor({ ...none, altKey: true, shiftKey: true })).toBe(HIGHLIGHT_COLORS.alt);
  });
});

describe('highlightShadow', () => {
  it('draws only inset shadows in the given color, stronger for each style', () => {
    const blur = HIGHLIGHT_STYLES.map((style) => {
      const shadow = highlightShadow('#ff5f6d', style);
      for (const part of shadow.split(', ')) expect(part).toMatch(/^inset .*#ff5f6d/);
      return Number(shadow.match(/inset 0 0 (\d+)px/)?.[1]);
    });
    expect(blur).toEqual([...blur].sort((a, b) => a - b));
    expect(new Set(blur).size).toBe(HIGHLIGHT_STYLES.length);
  });
});
