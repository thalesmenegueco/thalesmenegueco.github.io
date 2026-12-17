import type { LabModule } from './lab.types';
import natureza from './modules/natureza.json';

/**
 * The modules that ship with the site, one JSON file each in `./modules/`.
 *
 * Adding a module is dropping its JSON next to the others and importing it
 * here: there is no routing or registration beyond this list. The imports are
 * cast rather than typed because TypeScript widens JSON literals; the shape is
 * enforced by `lab-content.spec.ts`, which runs every module through
 * `validateLabModule`.
 */
export const BUNDLED_LAB_MODULES: readonly LabModule[] = [
  natureza as unknown as LabModule,
];
