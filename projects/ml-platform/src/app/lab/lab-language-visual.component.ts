import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CORPUS_READINGS, LANGUAGE_CORPORA, MASK_SENTENCE } from './lab-language-corpus';
import {
  adjacentEntropy, entropy, frequencies, generateTokens, hiddenWordPositions,
  nextTokenContexts, successors,
} from './lab-language-math';
import type { LabLanguageMode } from './lab.types';

const PORTUGUESE = LANGUAGE_CORPORA[0].words;
const WORD_RANKS = frequencies(PORTUGUESE.flat());
const CONTEXTS = nextTokenContexts(PORTUGUESE).slice(0, 6);
const MARGINAL = new Map(frequencies(PORTUGUESE.flatMap(seq => seq.slice(1))).map(row => [row.token, row.probability]));
const MASK_PARTS = MASK_SENTENCE.split(/(\p{L}+(?:[’'-]\p{L}+)*)/gu);
const MASK_COUNT = Math.floor(MASK_PARTS.length / 2);

export function languageSliderLabel(mode: LabLanguageMode, value: number): string {
  switch (mode) {
    case 'language-frequency': return 'Idioma: ' + LANGUAGE_CORPORA[value].name;
    case 'language-zipf': return 'Posições no ranking: ' + value;
    case 'language-context': return 'Palavra anterior: ' + CONTEXTS[value - 1].token;
    case 'language-redundancy': return 'Ocultação desejada: ' + value + '%';
    case 'language-markov': return 'Contexto: ' + value + (value === 1 ? ' palavra' : ' palavras');
    case 'language-entropy': return 'Unidade: ' + (value === 0 ? 'caracteres' : 'palavras');
  }
}

@Component({
  selector: 'app-lab-language-visual',
  imports: [RouterLink],
  templateUrl: './lab-language-visual.component.html',
  styleUrl: './lab-language-visual.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabLanguageVisualComponent {
  readonly mode = input.required<LabLanguageMode>();
  readonly position = input.required<number>();
  readonly readings = CORPUS_READINGS;
  readonly format = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  readonly percent = (value: number) => this.format(value * 100) + '%';
  readonly information = (p: number) => this.format(-Math.log2(p)) + ' bits';
  readonly corpus = computed(() => LANGUAGE_CORPORA[this.position()] ?? LANGUAGE_CORPORA[0]);
  readonly characters = computed(() => this.corpus().characters.flat());
  readonly characterRanks = computed(() => frequencies(this.characters()));
  readonly frequencyScale = Math.ceil(20 * Math.max(...LANGUAGE_CORPORA.map(c => frequencies(c.characters.flat())[0].probability))) / 20;
  readonly characterRows = computed(() => this.characterRanks().slice(0, 12));
  readonly zipfRows = computed(() => WORD_RANKS.slice(0, this.position()).map((row, i) => ({
    ...row,
    rank: i + 1,
    expected: WORD_RANKS[0].count / (i + 1),
    actualWidth: 100 * row.count / WORD_RANKS[0].count,
    idealWidth: 100 / (i + 1),
  })));
  readonly contextNames = CONTEXTS.map(r => r.token);
  readonly context = computed(() => CONTEXTS[this.position() - 1] ?? CONTEXTS[0]);
  readonly following = computed(() => successors(PORTUGUESE, [this.context().token]));
  readonly conditionalRows = computed(() => frequencies(this.following()).map(row => ({
    ...row,
    baseline: MARGINAL.get(row.token) ?? 0,
  })));
  readonly contextShown = computed(() => this.conditionalRows().slice(0, 8));
  readonly remainingProbability = computed(() => this.conditionalRows().slice(8).reduce((s, row) => s + row.probability, 0));
  readonly hidden = computed(() => hiddenWordPositions(MASK_COUNT, this.position()));
  readonly reveal = linkedSignal(() => { this.position(); return false; });
  readonly maskedParts = computed(() => MASK_PARTS.map((part, i) => ({
    text: part,
    hidden: i % 2 === 1 && this.hidden().has((i - 1) / 2),
  })));
  readonly maskedCount = MASK_COUNT;
  readonly seed = linkedSignal(() => { this.mode(); return 42; });
  readonly nextSeed = (value: number) => value + 1;
  readonly generated = computed(() => generateTokens(PORTUGUESE, this.position(), 30, this.seed()));
  readonly entropyRows = computed(() => LANGUAGE_CORPORA.map(corpus => {
    const sequences = this.position() === 0 ? corpus.characters : corpus.words;
    const tokens = sequences.flat();
    const unique = new Set(tokens).size;
    return { name: corpus.name, count: tokens.length, unique, h: entropy(tokens),
      max: Math.log2(unique), ...adjacentEntropy(sequences) };
  }));
}
