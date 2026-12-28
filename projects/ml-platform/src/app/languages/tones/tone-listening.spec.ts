import { MANDARIN_WORDS } from '../mandarin-words';
import {
  answerFor, choicesFor, chooseTone, listeningRounds, MandarinTone, newRound,
  playbackAllowed, TONE_EXAMPLES, TONE_DESCRIPTIONS,
} from './tone-listening';

describe('tone listening catalogue and rounds', () => {
  it('covers all four full tones in each of the two independent syllable bases', () => {
    for (const base of ['ma', 'yi']) {
      expect(TONE_EXAMPLES.filter(e => e.syllables.length === 1 && e.syllables[0].base === base)
        .map(answerFor).sort()).toEqual([1, 2, 3, 4]);
    }
  });

  it('has an explicit contextual neutral syllable, not a fifth fixed contour', () => {
    const neutral = TONE_EXAMPLES.find(e => answerFor(e) === 0)!;
    expect(neutral.text).toBe('妈妈');
    expect(neutral.targetIndex).toBe(1);
    expect(neutral.syllables.map(s => s.lexical)).toEqual([1, 0]);
    expect(neutral.syllables.map(s => s.realized)).toEqual([1, 0]);
    expect(choicesFor(neutral)).toEqual([2, 0]);
    expect(TONE_DESCRIPTIONS[0].contour).toBeNull();
  });

  it('uses the existing dictionary by editorial key for contextual words', () => {
    for (const example of TONE_EXAMPLES.filter(e => e.wordKey)) {
      const word = MANDARIN_WORDS.find(w => (w.id ?? w.zh) === example.wordKey);
      expect(word).toBeDefined();
      expect(example.text).toBe(word!.zh);
      expect(example.pinyin).toBe(word!.pinyin);
      expect(example.meaning).toBe(word!.meaning);
      expect(example.syllables.map(s => s.pinyin).join('')).toBe(word!.pinyin);
    }
  });

  it('has unique versioned examples and opaque audio names with valid alternatives', () => {
    expect(new Set(TONE_EXAMPLES.map(e => e.id)).size).toBe(TONE_EXAMPLES.length);
    expect(new Set(TONE_EXAMPLES.map(e => e.reference.file)).size).toBe(TONE_EXAMPLES.length);
    for (const example of TONE_EXAMPLES) {
      expect(example.version).toBeGreaterThan(0);
      expect(example.reference.file).toMatch(/^audio\/tones\/preview\/\d{2}(?:-v\d+)?\.wav$/);
      expect(example.reference.origin).toBeTruthy();
      expect(example.reference.authorization).toBeTruthy();
      expect(example.reference.variant).toBeTruthy();
      expect(example.targetIndex).toBeGreaterThanOrEqual(0);
      expect(example.targetIndex).toBeLessThan(example.syllables.length);
      expect(choicesFor(example).length).toBe(2);
      expect(choicesFor(example)).toContain(answerFor(example));
      expect(example.alternative).not.toBe(answerFor(example));
    }
  });

  it('keeps approved-for-preview isolated audio paths and invalidates the old contextual audio cache', () => {
    for (const example of TONE_EXAMPLES) {
      const contextual = example.syllables.length > 1;
      expect(example.version).toBe(contextual ? 2 : 1);
      expect(example.reference.file).toBe(`audio/tones/preview/${example.id}${contextual ? '-v2' : ''}.wav`);
      expect(example.reference.review).toBe('pending');
    }
  });

  it('does not allow pending audio in production and requires a named reviewer', () => {
    expect(listeningRounds(false)).toEqual([]);
    for (const example of TONE_EXAMPLES) {
      expect(playbackAllowed(example, false)).toBeFalse();
      expect(playbackAllowed(example, true)).toBeTrue();
    }
    const sample = TONE_EXAMPLES[0];
    expect(playbackAllowed({ ...sample, reference: { ...sample.reference, review: 'approved' } }, false)).toBeFalse();
    expect(playbackAllowed({ ...sample, reference: { ...sample.reference, review: 'approved', reviewer: 'Revisor' } }, false)).toBeTrue();
  });

  it('shuffles inside each stage, without repeats or moving contextual examples ahead of isolation', () => {
    const first = listeningRounds(true, () => 0);
    const last = listeningRounds(true, () => .9999);
    expect(first.map(e => e.id)).not.toEqual(last.map(e => e.id));
    for (const rounds of [first, last]) {
      expect(rounds.length).toBe(TONE_EXAMPLES.length);
      expect(new Set(rounds.map(e => e.id)).size).toBe(rounds.length);
      expect(rounds.slice(0, 4).every(e => e.syllables[0].base === 'ma')).toBeTrue();
      expect(rounds.slice(4, 8).every(e => e.syllables[0].base === 'yi')).toBeTrue();
      expect(rounds.slice(8).every(e => e.syllables.length > 1)).toBeTrue();
    }
  });

  it('allows a single choice after listening, rejects foreign alternatives and resets only for a new round', () => {
    const example = TONE_EXAMPLES[0];
    const pending = newRound();
    expect(chooseTone(pending, example, answerFor(example))).toBe(pending);
    const heard = { ...pending, heard: true };
    const unavailable = ([0, 1, 2, 3, 4] as MandarinTone[]).find(t => !choicesFor(example).includes(t))!;
    expect(chooseTone(heard, example, unavailable)).toBe(heard);
    const wrong = chooseTone(heard, example, example.alternative);
    expect(wrong.answer).toBe(example.alternative);
    expect(chooseTone(wrong, example, answerFor(example))).toBe(wrong);
    expect(newRound()).toEqual({ heard: false, answer: null });
  });
});
