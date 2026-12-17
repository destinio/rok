import { Chess } from 'chess.js';
import { useMemo, useState } from 'react';

/** The position after ply `index` (-1 = the start), replayed from UCI moves. */
export function positionAt(
  initialFen: string,
  ucis: readonly string[],
  index: number,
): { fen: string; lastMove: { from: string; to: string } | null } {
  const chess = new Chess(initialFen);
  for (const uci of ucis.slice(0, index + 1)) chess.move(uci);
  const last = index >= 0 ? ucis[index] : undefined;
  return { fen: chess.fen(), lastMove: last ? { from: last.slice(0, 2), to: last.slice(2, 4) } : null };
}

/** A looked-at move, and how many moves the game had when it was picked. */
export interface Picked {
  index: number;
  count: number;
}

/**
 * Which earlier move is shown, or null for the live position. Picking the newest move is live. With
 * `snapBack`, a new move (or a take back) returns to live: screens with no "Back to live" button use it,
 * so nobody misses the reply or keeps a board they can't move on.
 */
export function viewedIndex(picked: Picked | null, count: number, snapBack: boolean): number | null {
  if (!picked || picked.index >= count - 1) return null;
  if (snapBack && picked.count !== count) return null;
  return Math.max(-1, picked.index);
}

export interface MoveViewer {
  /** The earlier move shown (-1 = start position); null = live. */
  viewing: number | null;
  /** The move to highlight in the list: `viewing`, or the newest when live. */
  current: number;
  last: number;
  select(index: number): void;
  backToLive(): void;
}

/** Lets a live game look back at earlier moves (move list taps, arrow keys) while play goes on. */
export function useMoveViewer(count: number, { snapBack = false }: { snapBack?: boolean } = {}): MoveViewer {
  const [picked, setPicked] = useState<Picked | null>(null);
  const last = count - 1;
  const viewing = viewedIndex(picked, count, snapBack);
  return useMemo(
    () => ({
      viewing,
      current: viewing ?? last,
      last,
      select: (index: number) => setPicked(index >= last ? null : { index, count }),
      backToLive: () => setPicked(null),
    }),
    [viewing, last, count],
  );
}
