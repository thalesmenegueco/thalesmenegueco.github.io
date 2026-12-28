import quandoOSimples from './modules/quando-o-simples-se-torna-complexo.json';
import arquiteturaDaLinguagem from './modules/arquitetura-da-linguagem.json';
import realidadeEmBits from './modules/realidade-em-bits.json';
import type { LabModule } from './lab.types';
import daOrdemAoCaos from './modules/da-ordem-ao-caos.json';
import matematicaDosCiclos from './modules/matematica-dos-ciclos.json';
import natureza from './modules/natureza.json';
import naturezaDasFuncoes from './modules/natureza-das-funcoes.json';

/**
 * The modules that ship with the site, one JSON file each in `./modules/`.
 *
 * Adding a module is dropping its JSON next to the others and importing it
 * here, then assigning its id to one or more entries in lab-tracks.ts. See the
 * README for the learning index and the static host's reserved module IDs.
 * The imports are cast rather than typed because TypeScript widens JSON literals; the shape is
 * enforced by `lab-content.spec.ts`, which runs every module through
 * `validateLabModule`.
 */
export const BUNDLED_LAB_MODULES: readonly LabModule[] = [
  natureza as unknown as LabModule,
  naturezaDasFuncoes as unknown as LabModule,
  matematicaDosCiclos as unknown as LabModule,
  daOrdemAoCaos as unknown as LabModule,
  realidadeEmBits as unknown as LabModule,
  arquiteturaDaLinguagem as unknown as LabModule,
  quandoOSimples as unknown as LabModule,
];
