import type { Side } from '@rok/rules';

/** Teaching marks drawn over the squares by Board8 (Learn screens). */
export interface BoardMarks {
  /** Ringed squares. */
  circles?: readonly string[];
  /** Squares tinted lime (good) or pink (bad). */
  good?: readonly string[];
  bad?: readonly string[];
  /** A region outlined as one shape, like the squares a lone king can still reach. */
  box?: readonly string[];
}

const FILES = 'abcdefgh';

/** Top-left corner of `square` in an 8x8 grid seen from `orientation`'s side; null for bad squares. */
export function squareXY(square: string, orientation: Side): { x: number; y: number } | null {
  const f = FILES.indexOf(square[0] ?? '');
  const r = Number(square[1]) - 1;
  if (square.length !== 2 || f < 0 || !(r >= 0 && r < 8)) return null;
  return orientation === 'white' ? { x: f, y: 7 - r } : { x: 7 - f, y: r };
}

/** Outline of a set of squares: the unit edges between a square in the set and one outside it (or the board edge). */
export function boxEdges(squares: readonly string[], orientation: Side): { x1: number; y1: number; x2: number; y2: number }[] {
  const cells = new Set<string>();
  for (const sq of squares) {
    const p = squareXY(sq, orientation);
    if (p) cells.add(`${p.x},${p.y}`);
  }
  const has = (x: number, y: number) => cells.has(`${x},${y}`);
  const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const cell of cells) {
    const [x, y] = cell.split(',').map(Number) as [number, number];
    if (!has(x, y - 1)) edges.push({ x1: x, y1: y, x2: x + 1, y2: y });
    if (!has(x, y + 1)) edges.push({ x1: x, y1: y + 1, x2: x + 1, y2: y + 1 });
    if (!has(x - 1, y)) edges.push({ x1: x, y1: y, x2: x, y2: y + 1 });
    if (!has(x + 1, y)) edges.push({ x1: x + 1, y1: y, x2: x + 1, y2: y + 1 });
  }
  return edges;
}

/** Every square name with its grid position, for coordinates drawn on the squares. */
export function allSquares(orientation: Side): { square: string; x: number; y: number }[] {
  const out: { square: string; x: number; y: number }[] = [];
  for (const f of FILES)
    for (let r = 1; r <= 8; r++) {
      const square = `${f}${r}`;
      const p = squareXY(square, orientation);
      if (p) out.push({ square, ...p });
    }
  return out;
}

/**
 * Colors for squares a player highlights with a right click: red by default, like most chess sites, and another
 * color with a key held. Bright enough to stand out on light and dark board themes.
 */
export const HIGHLIGHT_COLORS = {
  default: '#ff5f6d',
  shift: '#3ddc84',
  ctrl: '#ff9a1a',
  alt: '#3cc8ff',
  meta: '#ffd84d',
} as const;

export interface Modifiers {
  shiftKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
}

/** The highlight color for the keys held, checked in the same order react-chessboard picks an arrow color. */
export function highlightColor(keys: Modifiers): string {
  if (keys.altKey) return HIGHLIGHT_COLORS.alt;
  if (keys.shiftKey) return HIGHLIGHT_COLORS.shift;
  if (keys.ctrlKey) return HIGHLIGHT_COLORS.ctrl;
  if (keys.metaKey) return HIGHLIGHT_COLORS.meta;
  return HIGHLIGHT_COLORS.default;
}

/** Right-clicking a highlighted square in the same color clears it; another color recolors it. */
export function toggleHighlight(highlights: Readonly<Record<string, string>>, square: string, color: string): Record<string, string> {
  const next = { ...highlights };
  if (next[square] === color) delete next[square];
  else next[square] = color;
  return next;
}

/** How strongly a right-click highlight glows; picked in Settings. */
export const HIGHLIGHT_STYLES = ['soft', 'medium', 'strong'] as const;
export type HighlightStyle = (typeof HIGHLIGHT_STYLES)[number];
export const DEFAULT_HIGHLIGHT_STYLE: HighlightStyle = 'medium';

/**
 * A right-click highlight as inset shadows only: a soft glow falling inward from the square's edges. Shadows paint
 * over the square's tints (last move, selection, check, move dots) without replacing them, and under the piece, so
 * none of them gets hidden and the center stays clear.
 */
export function highlightShadow(color: string, style: HighlightStyle): string {
  if (style === 'soft') return `inset 0 0 8px 1px ${color}`;
  if (style === 'strong') return `inset 0 0 16px 5px ${color}, inset 0 0 0 1px ${color}99`;
  return `inset 0 0 12px 3px ${color}`;
}
