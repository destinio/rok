import { START_FEN } from '@rok/rules';
import { describe, expect, it } from 'vitest';
import { positionAt, viewedIndex } from './moveViewer';

describe('viewedIndex', () => {
  it('is live with nothing picked or the newest move picked', () => {
    expect(viewedIndex(null, 5, false)).toBeNull();
    expect(viewedIndex({ index: 4, count: 5 }, 5, false)).toBeNull();
  });

  it('shows an earlier move, the start included', () => {
    expect(viewedIndex({ index: 2, count: 5 }, 5, false)).toBe(2);
    expect(viewedIndex({ index: -1, count: 5 }, 5, false)).toBe(-1);
  });

  it('keeps looking back when a move arrives, unless it snaps back', () => {
    expect(viewedIndex({ index: 2, count: 5 }, 6, false)).toBe(2);
    expect(viewedIndex({ index: 2, count: 5 }, 6, true)).toBeNull();
  });

  it('returns to live after a take back with snap back', () => {
    expect(viewedIndex({ index: 1, count: 5 }, 3, true)).toBeNull();
  });
});

describe('positionAt', () => {
  const ucis = ['e2e4', 'e7e5', 'g1f3'];

  it('is the start position before any move', () => {
    expect(positionAt(START_FEN, ucis, -1)).toEqual({ fen: START_FEN, lastMove: null });
  });

  it('replays up to and including the picked move', () => {
    const after = positionAt(START_FEN, ucis, 1);
    expect(after.fen).toBe('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');
    expect(after.lastMove).toEqual({ from: 'e7', to: 'e5' });
  });
});
