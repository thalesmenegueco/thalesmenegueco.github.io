import { CORPUS_READINGS, LANGUAGE_CORPORA } from './lab-language-corpus';
import {
  adjacentEntropy, entropy, frequencies, generateTokens, hiddenWordPositions, latinWords,
  nextTokenContexts, successors, writtenCharacters,
} from './lab-language-math';

describe('language experiments', () => {
  it('counts Unicode letters, preserving accents, and uses authored Mandarin segmentation', () => {
    expect(latinWords('Olá, OLÁ! bem-vindo.')).toEqual(['olá', 'olá', 'bem-vindo']);
    expect(writtenCharacters('A\u0301 中 ！')).toEqual(['á', '中']);
    expect(CORPUS_READINGS.length).toBe(4);
    expect(LANGUAGE_CORPORA[2].words[0]).toEqual(['今天', '是', '星期天']);
    expect(LANGUAGE_CORPORA[2].characters[0]).toEqual(['今', '天', '是', '星', '期', '天']);
  });

  it('sorts ties deterministically and normalizes probabilities', () => {
    expect(frequencies(['b', 'a', 'b', 'c'])).toEqual([
      { token: 'b', count: 2, probability: 0.5 },
      { token: 'a', count: 1, probability: 0.25 },
      { token: 'c', count: 1, probability: 0.25 },
    ]);
    expect(entropy([])).toBe(0);
    expect(entropy(['a', 'b'])).toBe(1);
    expect(entropy(['a', 'a'])).toBe(0);
  });

  it('counts contextual successors only within each sequence', () => {
    const seq = [['a', 'b', 'c'], ['a', 'b'], ['b', 'd']];
    expect(successors(seq, ['a'])).toEqual(['b', 'b']);
    expect(successors(seq, ['a', 'b'])).toEqual(['c']);
    expect(successors(seq, ['c'])).toEqual([]);
    expect(nextTokenContexts(seq).find(row => row.token === 'b')?.count).toBe(2);
  });

  it('compares entropy on the same successor population', () => {
    expect(adjacentEntropy([['a', 'x'], ['b', 'y']])).toEqual({ marginal: 1, conditional: 0, pairs: 2 });
    const independent = adjacentEntropy([['a', 'x'], ['a', 'y'], ['b', 'x'], ['b', 'y']]);
    expect(independent.conditional).toBeCloseTo(independent.marginal, 10);
    for (const corpus of LANGUAGE_CORPORA) {
      for (const sequences of [corpus.words, corpus.characters]) {
        const result = adjacentEntropy(sequences);
        expect(result.pairs).toBeGreaterThan(0);
        expect(result.conditional).toBeLessThanOrEqual(result.marginal + 1e-10);
        expect(entropy(sequences.flat())).toBeLessThanOrEqual(Math.log2(new Set(sequences.flat()).size) + 1e-10);
      }
    }
  });

  it('hides nested sets with deterministic positions, including 0% and 100%', () => {
    const low = hiddenWordPositions(25, 20);
    const high = hiddenWordPositions(25, 60);
    expect(low.size).toBe(5);
    expect(high.size).toBe(15);
    expect([...low].every(i => high.has(i))).toBeTrue();
    expect(hiddenWordPositions(25, 0).size).toBe(0);
    expect(hiddenWordPositions(25, 100).size).toBe(25);
    expect([...low]).toEqual([...hiddenWordPositions(25, 20)]);
  });

  it('generates reproducibly and backs off from contexts without successors', () => {
    const fixture = [['a']];
    expect(generateTokens(fixture, 2, 5, 42)).toEqual({ tokens: ['a', 'a', 'a', 'a', 'a'], backoffs: 4 });
    const sequences = LANGUAGE_CORPORA[0].words;
    for (const order of [0, 1, 2]) {
      const result = generateTokens(sequences, order, 30, 42);
      expect(result).toEqual(generateTokens(sequences, order, 30, 42));
      expect(result.tokens.length).toBe(30);
      expect(result.tokens.every(t => sequences.flat().includes(t))).toBeTrue();
    }
    expect(generateTokens(sequences, 0, 30, 42).backoffs).toBe(0);
  });
});
