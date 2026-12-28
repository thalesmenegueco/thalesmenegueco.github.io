import { MANDARIN_WORDS } from '../mandarin-words';

export type MandarinTone = 0 | 1 | 2 | 3 | 4;
type FullTone = Exclude<MandarinTone, 0>;

export interface ToneSyllable {
  readonly base: string;
  readonly pinyin: string;
  readonly lexical: MandarinTone;
  readonly realized: MandarinTone;
  readonly window?: readonly [number, number];
}

export interface ToneAudioReference {
  readonly file: string;
  readonly origin: string;
  readonly authorization: string;
  readonly variant: string;
  readonly review: 'pending' | 'approved';
  readonly reviewer: string | null;
  readonly analysisVersion: number | null;
}

export interface ToneExample {
  readonly id: string;
  readonly version: number;
  readonly modality: 'perceive';
  readonly objective: string;
  readonly wordKey?: string;
  readonly text: string;
  readonly meaning: string;
  readonly pinyin: string;
  readonly syllables: readonly ToneSyllable[];
  readonly targetIndex: number;
  readonly alternative: MandarinTone;
  readonly reference: ToneAudioReference;
}

export const TONE_DESCRIPTIONS = {
  1: { name: '1º tom', movement: 'Alto e estável', hint: 'A voz se mantém relativamente alta.', contour: 'M 5 13 L 95 13' },
  2: { name: '2º tom', movement: 'Ascendente', hint: 'A voz sobe ao longo da sílaba.', contour: 'M 5 40 Q 45 40 95 8' },
  3: { name: '3º tom', movement: 'Baixo / com vale', hint: 'A voz fica baixa; isoladamente, pode voltar a subir. Na fala encadeada, nem sempre sobe.', contour: 'M 5 27 Q 45 62 60 42 Q 78 29 95 14' },
  4: { name: '4º tom', movement: 'Descendente', hint: 'A voz começa alta e cai rapidamente.', contour: 'M 5 8 L 95 48' },
  0: { name: 'Tom neutro', movement: 'Breve e leve', hint: 'Sua altura depende da sílaba anterior; não tem uma curva fixa.', contour: null },
} as const;

const PREVIEW_ORIGIN = 'Síntese local eSpeak NG 1.51, cmn-latn-pinyin, 110 palavras/minuto';
const reference = (id: string, version = 1): ToneAudioReference => ({
  file: `audio/tones/preview/${id}${version > 1 ? '-v' + version : ''}.wav`,
  origin: version === 2 ? PREVIEW_ORIGIN + '; palavra contínua e rampas de 2 ms nas bordas de silêncio' : PREVIEW_ORIGIN,
  authorization: 'Síntese gerada para o protótipo; não é uma gravação de terceiros.',
  variant: 'Mandarim padrão pretendido (síntese por pinyin)',
  review: 'pending',
  reviewer: null,
  analysisVersion: null,
});

function syllable(base: string, pinyin: string, tone: MandarinTone): ToneSyllable {
  return { base, pinyin, lexical: tone, realized: tone };
}

function isolated(id: string, text: string, meaning: string, base: string, pinyin: string,
  tone: FullTone, alternative: FullTone): ToneExample {
  return { id, version: 1, modality: 'perceive', objective: 'Reconhecer o movimento de uma sílaba isolada.',
    text, meaning, pinyin, syllables: [syllable(base, pinyin, tone)], targetIndex: 0, alternative,
    reference: reference(id) };
}

function contextual(id: string, wordKey: string, syllables: readonly ToneSyllable[],
  alternative: MandarinTone): ToneExample {
  const word = MANDARIN_WORDS.find(item => (item.id ?? item.zh) === wordKey);
  if (!word) throw new Error('Chave lexical inválida no laboratório de tons: ' + wordKey);
  return { id, version: 2, modality: 'perceive', objective: 'Reconhecer o movimento da segunda sílaba.',
    wordKey, text: word.zh, meaning: word.meaning, pinyin: word.pinyin, syllables,
    targetIndex: 1, alternative, reference: reference(id, 2) };
}

/** The laboratory's own isolated examples do not modify the reader dictionary. */
export const TONE_EXAMPLES: readonly ToneExample[] = [
  isolated('01', '妈', 'mãe; mamãe', 'ma', 'mā', 1, 4),
  isolated('02', '麻', 'cânhamo', 'ma', 'má', 2, 3),
  isolated('03', '马', 'cavalo', 'ma', 'mǎ', 3, 2),
  isolated('04', '骂', 'repreender; xingar', 'ma', 'mà', 4, 1),
  isolated('05', '衣', 'roupa; vestimenta', 'yi', 'yī', 1, 2),
  isolated('06', '姨', 'tia (materna)', 'yi', 'yí', 2, 1),
  isolated('07', '椅', 'cadeira', 'yi', 'yǐ', 3, 4),
  isolated('08', '意', 'ideia; intenção', 'yi', 'yì', 4, 3),
  contextual('09', '妈妈', [syllable('ma', 'mā', 1), syllable('ma', 'ma', 0)], 2),
  contextual('10', '中国', [syllable('zhong', 'zhōng', 1), syllable('guo', 'guó', 2)], 0),
];

export function answerFor(example: ToneExample): MandarinTone {
  return example.syllables[example.targetIndex].realized;
}

export function choicesFor(example: ToneExample): MandarinTone[] {
  // Stable order within the question; not the order of the right answer.
  return [answerFor(example), example.alternative].sort((a, b) => (a || 5) - (b || 5));
}

export function playbackAllowed(example: ToneExample, preview: boolean): boolean {
  return preview || (example.reference.review === 'approved' && !!example.reference.reviewer?.trim());
}

export function listeningRounds(preview: boolean, random = Math.random): ToneExample[] {
  // Advance from the same syllable to a different base, then to words in context.
  const groups = [
    TONE_EXAMPLES.filter(e => e.syllables.length === 1 && e.syllables[0].base === 'ma'),
    TONE_EXAMPLES.filter(e => e.syllables.length === 1 && e.syllables[0].base === 'yi'),
    TONE_EXAMPLES.filter(e => e.syllables.length > 1),
  ];
  return groups.flatMap(group => {
    const rounds = group.filter(e => playbackAllowed(e, preview));
    for (let i = rounds.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [rounds[i], rounds[j]] = [rounds[j], rounds[i]];
    }
    return rounds;
  });
}

export interface ListeningRoundState {
  readonly heard: boolean;
  readonly answer: MandarinTone | null;
}

export const newRound = (): ListeningRoundState => ({ heard: false, answer: null });

export function chooseTone(state: ListeningRoundState, example: ToneExample, tone: MandarinTone): ListeningRoundState {
  if (!state.heard || state.answer !== null || !choicesFor(example).includes(tone)) return state;
  return { ...state, answer: tone };
}
