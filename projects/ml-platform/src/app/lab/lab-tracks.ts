/** Editorial groups of bundled modules. Membership may overlap; there is no required order or completion gate. */
export interface LabTrack {
  readonly id: string;
  readonly title: string;
  /** One investigable question grounded in the bundled lessons of this track. */
  readonly question: string;
  readonly icon: string;
  readonly concepts: readonly string[];
  readonly moduleIds: readonly string[];
}

/** Lightweight metadata shared by the home and lab hub; never imports lesson JSON. */
export const LAB_TRACKS: readonly LabTrack[] = [
  {
    id: 'matematica-e-padroes',
    title: 'Matemática e padrões',
    question: 'Como uma regra matemática pode gerar padrões regulares ou aparentemente imprevisíveis?',
    icon: 'icons/lab-patterns.svg',
    concepts: ['Funções', 'Trigonometria', 'Periodicidade', 'Sistemas dinâmicos', 'Caos'],
    moduleIds: ['natureza-das-funcoes', 'matematica-dos-ciclos', 'da-ordem-ao-caos', 'quando-o-simples-se-torna-complexo'],
  },
  {
    id: 'entre-a-ordem-e-a-complexidade',
    title: 'Entre a ordem e a complexidade',
    question: 'Como regras simples podem criar estruturas tão complexas?',
    icon: 'icons/lab-complexity.svg',
    concepts: ['Autômatos celulares', 'Regras locais', 'Emergência', 'Fractais', 'Caos'],
    moduleIds: ['quando-o-simples-se-torna-complexo', 'da-ordem-ao-caos'],
  },
  {
    id: 'informacao-e-mundo-digital',
    title: 'Informação e mundo digital',
    question: 'Quantos bits são necessários para representar uma imagem?',
    icon: 'icons/lab-information.svg',
    concepts: ['Bits', 'Probabilidade', 'Entropia', 'Pixels e RGB', 'Compressão'],
    moduleIds: ['natureza', 'realidade-em-bits', 'arquitetura-da-linguagem'],
  },
  {
    id: 'linguagem-e-informacao',
    title: 'Linguagem e informação',
    question: 'É possível prever a próxima palavra de uma frase?',
    icon: 'icons/lab-language.svg',
    concepts: ['Frequência', 'Lei de Zipf', 'Contexto', 'Redundância', 'Cadeias de Markov'],
    moduleIds: ['arquitetura-da-linguagem'],
  },
];
