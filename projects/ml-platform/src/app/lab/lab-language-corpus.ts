import { MANDARIN_TEXTS } from '../languages/mandarin-content';
import { latinWords, writtenCharacters, type TokenSequences } from './lab-language-math';

// The existing HSK 1 readings and pt-BR translations, plus original English
// translations of those same stories. Explicit IDs keep the comparison stable.
const ENGLISH: Readonly<Record<string, readonly string[]>> = {
  'hsk1-meu-domingo': [
    'Today is Sunday. I am very happy.',
    'At seven in the morning, I got up. My father and mother got up too.',
    'We went to the shop to buy fruit. Mom bought three apples. I bought two.',
    'In the afternoon I read a book at home. The book is very interesting.',
    'At nine in the evening I go to sleep. I love my family.',
  ],
  'hsk1-quem-e-wang-ming': [
    'Class began. The teacher asked: Who is Wang Ming?',
    'A student stood up and said: I am Wang Ming.',
    'The teacher said: Good, please answer this question. What does your name mean?',
    'The student thought for a moment and said: I do not know, but I am Wang Ming.',
    'Everyone laughed. The teacher laughed too and said: All right, you may sit down.',
  ],
  'hsk1-gato-no-computador': [
    'This afternoon I am working at home. The computer is on the table.',
    'My cat arrived. It looked at me and then at the computer.',
    'It sat on the computer and did not want to leave.',
    'I said: Little cat, I need to work. Please sit down below.',
    'The cat meowed once, closed its eyes and fell asleep. I could only drink tea.',
  ],
  'hsk1-xicara-de-cafe': [
    'Behind the school there is a small coffee shop.',
    'I went inside and saw a Chinese friend.',
    'I asked her: Is the coffee good? She said: Very good and not expensive.',
    'I said to the attendant: Hello, I would like a cup of hot coffee, thank you.',
    'It was my first time using Chinese to buy something. I was very happy.',
  ],
};

export interface LanguageCorpus {
  name: string;
  sample: string;
  words: TokenSequences;
  characters: TokenSequences;
}

const texts = Object.keys(ENGLISH).map(id => {
  const text = MANDARIN_TEXTS.find(t => t.id === id);
  if (!text) throw new Error('Missing Lab corpus reading: ' + id);
  return text;
});

function latinCorpus(name: string, paragraphs: string[]): LanguageCorpus {
  const sentences = paragraphs.flatMap(p => p.split(/[.!?…]+/u)).filter(p => latinWords(p).length);
  return { name, sample: paragraphs[0], words: sentences.map(latinWords), characters: sentences.map(writtenCharacters) };
}

const mandarinWords: string[][] = [];
for (const text of texts) {
  for (const paragraph of text.tokens) {
    let sequence: string[] = [];
    for (const token of paragraph) {
      if (token.word) sequence.push(token.word.zh);
      else if (/[。！？…]/u.test(token.literal) && sequence.length) {
        mandarinWords.push(sequence);
        sequence = [];
      }
    }
    if (sequence.length) mandarinWords.push(sequence);
  }
}

export const LANGUAGE_CORPORA: readonly LanguageCorpus[] = [
  latinCorpus('Português', texts.flatMap(t => t.translation)),
  latinCorpus('Inglês', texts.flatMap(t => ENGLISH[t.id])),
  {
    name: 'Mandarim',
    sample: texts[0].tokens[0].map(t => t.word?.zh ?? t.literal).join(''),
    words: mandarinWords,
    characters: mandarinWords.map(seq => writtenCharacters(seq.join(''))),
  },
];

export const CORPUS_READINGS = texts.map(t => ({ id: t.id, title: t.title }));
export const MASK_SENTENCE = texts[0].translation.join(' ');
