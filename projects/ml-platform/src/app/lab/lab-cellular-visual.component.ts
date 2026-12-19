import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  activeCells, CELLULAR_MAX_GENERATION, differingCells, ELEMENTARY_WIDTH, elementaryHistory,
  elementaryRuleTable, lifeGeneration, LIFE_HEIGHT, LIFE_WIDTH, type CellGrid,
} from './lab-cellular-math';
import type { LabCellularMode } from './lab.types';

/** One SVG path per layer, avoiding a DOM node per cell. */
function gridPath(grid: CellGrid, visible: (x: number, y: number) => boolean): string {
  const parts: string[] = [];
  grid.forEach((row, y) => row.forEach((_, x) => {
    if (visible(x, y)) parts.push(`M${x + 0.08} ${y + 0.08}h.84v.84h-.84z`);
  }));
  return parts.join('');
}

@Component({
  selector: 'app-lab-cellular-visual',
  templateUrl: './lab-cellular-visual.component.html',
  styleUrl: './lab-cellular-visual.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabCellularVisualComponent {
  readonly mode = input.required<LabCellularMode>();
  readonly position = input.required<number>();
  readonly generation = computed(() => this.mode() === 'cellular-rule' ? CELLULAR_MAX_GENERATION : this.position());
  readonly rule = computed(() => this.mode() === 'cellular-rule' ? this.position() : this.mode() === 'cellular-evolution' ? 90 : 30);
  readonly history = computed(() => elementaryHistory(this.rule(), this.generation()));
  readonly alternate = computed(() => elementaryHistory(this.rule(), this.generation(), true));
  readonly ruleTable = computed(() => elementaryRuleTable(this.rule()));
  readonly board = computed(() => lifeGeneration(this.position()));
  readonly elementaryViewBox = `0 0 ${ELEMENTARY_WIDTH} ${CELLULAR_MAX_GENERATION + 1}`;
  readonly lifeViewBox = `0 0 ${LIFE_WIDTH} ${LIFE_HEIGHT}`;
  readonly historyPath = computed(() => {
    const grid = this.history();
    return gridPath(grid, (x, y) => grid[y][x] === 1);
  });
  readonly alternatePath = computed(() => {
    const grid = this.alternate();
    return gridPath(grid, (x, y) => grid[y][x] === 1);
  });
  readonly differencePath = computed(() => {
    const a = this.history(), b = this.alternate();
    return gridPath(b, (x, y) => a[y][x] !== b[y][x]);
  });
  readonly lifePath = computed(() => {
    const grid = this.board();
    return gridPath(grid, (x, y) => grid[y][x] === 1);
  });
  readonly population = computed(() => this.mode() === 'cellular-life'
    ? this.board().reduce((sum, row) => sum + activeCells(row), 0)
    : activeCells(this.history()[this.generation()]));
  readonly differences = computed(() => differingCells(this.history()[this.generation()], this.alternate()[this.generation()]));
}
