/** Elementary cellular automata (Wolfram numbering) and Conway's Life.
 * All updates are synchronous; cells outside the finite grids are zero.
 */
export type Cell = 0 | 1;
export type CellGrid = readonly (readonly Cell[])[];
export const ELEMENTARY_WIDTH = 69;
export const CELLULAR_MAX_GENERATION = 32;
export const LIFE_WIDTH = 32;
export const LIFE_HEIGHT = 24;

/** Neighborhood 000 corresponds to bit 0, 111 to bit 7. */
export function elementaryOutput(rule: number, left: Cell, center: Cell, right: Cell): Cell {
  return ((rule >> (4 * left + 2 * center + right)) & 1) as Cell;
}

export function elementaryRuleTable(rule: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const n = 7 - i;
    return { neighborhood: n.toString(2).padStart(3, '0'), output: (rule >> n) & 1 };
  });
}

export function elementaryStep(row: readonly Cell[], rule: number): Cell[] {
  return row.map((center, i) => elementaryOutput(rule, row[i - 1] ?? 0, center, row[i + 1] ?? 0));
}

export function elementaryHistory(rule: number, generations: number, perturbed = false): Cell[][] {
  const center = Math.floor(ELEMENTARY_WIDTH / 2);
  const seed: Cell[] = Array.from({ length: ELEMENTARY_WIDTH }, (_, i) =>
    i === center || (perturbed && i === center - 1) ? 1 : 0);
  const rows = [seed];
  for (let t = 0; t < generations; t++) rows.push(elementaryStep(rows[t], rule));
  return rows;
}

export function differingCells(a: readonly Cell[], b: readonly Cell[]): number {
  return a.reduce<number>((sum, cell, i) => sum + Number(cell !== b[i]), 0);
}

export function lifeStep(grid: CellGrid): Cell[][] {
  return grid.map((row, y) => row.map((cell, x) => {
    let neighbors = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx || dy) neighbors += grid[y + dy]?.[x + dx] ?? 0;
      }
    }
    return neighbors === 3 || (cell === 1 && neighbors === 2) ? 1 : 0;
  }));
}

/** Three independent patterns, spaced so they do not interact for 32 steps. */
export function lifeSeed(): Cell[][] {
  const grid: Cell[][] = Array.from({ length: LIFE_HEIGHT }, () =>
    Array<Cell>(LIFE_WIDTH).fill(0));
  const patterns = [
    [[3, 2], [4, 3], [2, 4], [3, 4], [4, 4]], // glider
    [[23, 3], [24, 3], [23, 4], [24, 4]], // still life
    [[23, 17], [24, 17], [25, 17]], // blinker
  ];
  for (const pattern of patterns) for (const [x, y] of pattern) grid[y][x] = 1;
  return grid;
}

export function lifeGeneration(generation: number): Cell[][] {
  let grid = lifeSeed();
  for (let t = 0; t < generation; t++) grid = lifeStep(grid);
  return grid;
}

export function activeCells(row: readonly Cell[]): number {
  return row.reduce<number>((sum, cell) => sum + cell, 0);
}
