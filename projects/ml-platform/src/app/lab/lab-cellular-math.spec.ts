import {
  activeCells, differingCells, elementaryHistory, elementaryOutput, elementaryRuleTable,
  elementaryStep, ELEMENTARY_WIDTH, lifeGeneration, lifeStep, type CellGrid,
} from './lab-cellular-math';

describe('cellular automata', () => {
  it('uses the conventional eight-bit rule numbering', () => {
    expect(elementaryRuleTable(30).map(entry => entry.output).join('')).toBe('00011110');
    expect(elementaryRuleTable(90).map(entry => entry.output).join('')).toBe('01011010');
    expect(elementaryOutput(90, 1, 1, 1)).toBe(0);
    expect(elementaryOutput(90, 0, 0, 1)).toBe(1);
  });
  it('has fixed-zero exterior and synchronous updates', () => {
    expect(elementaryStep([0, 1, 0], 90)).toEqual([1, 0, 1]);
    expect(elementaryStep([1, 0, 0], 90)).toEqual([0, 1, 0]);
    expect(elementaryStep([0, 1, 0], 0)).toEqual([0, 0, 0]);
    expect(elementaryStep([0, 1, 0], 255)).toEqual([1, 1, 1]);
  });
  it('produces the first generations of the Rule 90 triangle', () => {
    const history = elementaryHistory(90, 3);
    expect(history.map(activeCells)).toEqual([1, 2, 2, 4]);
    expect(history.every(row => row.length === ELEMENTARY_WIDTH)).toBeTrue();
    expect(elementaryHistory(90, 31)[31].filter(cell => cell === 1).length).toBe(32);
  });
  it('changes precisely one seed cell and measures subsequent differences', () => {
    const a = elementaryHistory(30, 32);
    const b = elementaryHistory(30, 32, true);
    expect(differingCells(a[0], b[0])).toBe(1);
    expect(differingCells(a[32], b[32])).toBe(29);
    for (let t = 0; t <= 32; t++) {
      expect(differingCells(a[t], b[t])).toBeLessThanOrEqual(2 * t + 1);
    }
    expect(elementaryHistory(30, 32)).toEqual(a);
  });
  it('uses no wraparound and does not mutate the grid', () => {
    const grid: CellGrid = [[1, 0, 1], [0, 0, 0], [1, 0, 0]];
    expect(lifeStep(grid)).toEqual([[0, 0, 0], [0, 1, 0], [0, 0, 0]]);
    expect(grid[0]).toEqual([1, 0, 1]);
  });
  it('keeps the block stable, blinker periodic and translates the glider after four steps', () => {
    const crop = (grid: CellGrid, x: number, y: number, w: number, h: number) =>
      grid.slice(y, y + h).map(row => row.slice(x, x + w));
    const seed = lifeGeneration(0), one = lifeGeneration(1), two = lifeGeneration(2), four = lifeGeneration(4);
    expect(crop(one, 23, 3, 2, 2)).toEqual([[1, 1], [1, 1]]);
    expect(crop(one, 22, 16, 5, 3)).not.toEqual(crop(seed, 22, 16, 5, 3));
    expect(crop(two, 22, 16, 5, 3)).toEqual(crop(seed, 22, 16, 5, 3));
    expect(crop(four, 3, 3, 3, 3)).toEqual(crop(seed, 2, 2, 3, 3));
    expect(lifeGeneration(32).reduce((sum, row) => sum + activeCells(row), 0)).toBe(12);
  });
});
