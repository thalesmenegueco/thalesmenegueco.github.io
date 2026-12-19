/** Editorial groups of bundled modules. Membership may overlap; there is no required order or completion gate. */
export interface LabTrack {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly concepts: readonly string[];
  readonly moduleIds: readonly string[];
}

/** Lightweight metadata shared by the home and lab hub; never imports lesson JSON. */
export const LAB_TRACKS: readonly LabTrack[] = [
  {
    id: 'matematica-e-padroes',
    title: 'Matemática e padrões',
    description: 'Das curvas e ondas aos sistemas caóticos: descubra como regras simples geram formas e comportamentos complexos.',
    icon: 'icons/lab-patterns.svg',
    concepts: ['Funções', 'Trigonometria', 'Periodicidade', 'Sistemas dinâmicos', 'Caos'],
    moduleIds: ['natureza-das-funcoes', 'matematica-dos-ciclos', 'da-ordem-ao-caos', 'quando-o-simples-se-torna-complexo'],
  },
  {
    id: 'entre-a-ordem-e-a-complexidade',
    title: 'Entre a ordem e a complexidade',
    description: 'Investigue como estruturas complexas podem surgir de regras simples, dos autômatos celulares aos sistemas caóticos.',
    icon: 'icons/lab-complexity.svg',
    concepts: ['Autômatos celulares', 'Regras locais', 'Emergência', 'Fractais', 'Caos'],
    moduleIds: ['quando-o-simples-se-torna-complexo', 'da-ordem-ao-caos'],
  },
  {
    id: 'informacao-e-mundo-digital',
    title: 'Informação e mundo digital',
    description: 'De mensagens e textos a imagens digitais: explore como a informação é medida, codificada e comprimida.',
    icon: 'icons/lab-information.svg',
    concepts: ['Bits', 'Probabilidade', 'Entropia', 'Pixels e RGB', 'Compressão'],
    moduleIds: ['natureza', 'realidade-em-bits', 'arquitetura-da-linguagem'],
  },
  {
    id: 'linguagem-e-informacao',
    title: 'Linguagem e informação',
    description: 'Investigue a estrutura da linguagem por meio de padrões de palavras, previsões e relações de contexto.',
    icon: 'icons/lab-language.svg',
    concepts: ['Frequência', 'Lei de Zipf', 'Contexto', 'Redundância', 'Cadeias de Markov'],
    moduleIds: ['arquitetura-da-linguagem'],
  },
];
