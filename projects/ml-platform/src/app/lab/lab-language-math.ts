/** Pure token statistics for the language experiments. */
export type TokenSequences = readonly (readonly string[])[];
export interface Frequency {
  token: string;
  count: number;
  probability: number;
}

export function latinWords(text: string): string[] {
  return text.normalize('NFC').toLowerCase().match(/\p{L}+(?:[’'-]\p{L}+)*/gu) ?? [];
}

export function writtenCharacters(text: string): string[] {
  return Array.from(text.normalize('NFC').toLowerCase()).filter(c => /\p{L}/u.test(c));
}

export function frequencies(tokens: readonly string[]): Frequency[] {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return Array.from(counts, ([token, count]) => ({ token, count, probability: count / tokens.length }))
    .sort((a, b) => b.count - a.count || (a.token < b.token ? -1 : a.token > b.token ? 1 : 0));
}

export function entropy(tokens: readonly string[]): number {
  return frequencies(tokens).reduce((h, row) => h - row.probability * Math.log2(row.probability), 0);
}

/** Count observations of a following token, never across sequence boundaries. */
export function successors(sequences: TokenSequences, context: readonly string[]): string[] {
  const result: string[] = [];
  for (const seq of sequences) {
    for (let i = context.length; i < seq.length; i++) {
      if (context.every((token, j) => token === seq[i - context.length + j])) result.push(seq[i]);
    }
  }
  return result;
}

export function nextTokenContexts(sequences: TokenSequences): Frequency[] {
  return frequencies(sequences.flatMap(seq => seq.slice(0, -1)));
}

/** Same sample of adjacent pairs for marginal and conditional entropy. */
export function adjacentEntropy(sequences: TokenSequences): { marginal: number; conditional: number; pairs: number } {
  const following = sequences.flatMap(seq => seq.slice(1));
  const contexts = nextTokenContexts(sequences);
  return {
    marginal: entropy(following),
    conditional: contexts.reduce((sum, row) => sum + row.probability * entropy(successors(sequences, [row.token])), 0),
    pairs: following.length,
  };
}

/** A deterministic local random generator, sufficient for the didactic samples. */
function randomSource(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** Nested masks: increasing percentage hides more words, without moving existing holes. */
export function hiddenWordPositions(count: number, percentage: number, seed = 42): Set<number> {
  const positions = Array.from({ length: count }, (_, i) => i);
  const random = randomSource(seed);
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  return new Set(positions.slice(0, Math.round(count * percentage / 100)));
}

/** Sample empirical next-word counts, using shorter contexts when unseen. */
export function generateTokens(sequences: TokenSequences, order: number, length: number, seed: number): { tokens: string[]; backoffs: number } {
  const random = randomSource(seed);
  const all = successors(sequences, []);
  const tokens: string[] = [];
  let backoffs = 0;
  if (!all.length) return { tokens, backoffs };
  while (tokens.length < length) {
    const available = Math.min(order, tokens.length);
    let contextLength = available;
    let choices = all;
    while (contextLength > 0) {
      choices = successors(sequences, tokens.slice(-contextLength));
      if (choices.length) break;
      contextLength--;
    }
    if (contextLength === 0) choices = all;
    if (contextLength < available) backoffs++;
    tokens.push(choices[Math.floor(random() * choices.length)]);
  }
  return { tokens, backoffs };
}
