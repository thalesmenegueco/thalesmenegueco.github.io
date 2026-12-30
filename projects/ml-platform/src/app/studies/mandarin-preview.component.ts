import { Component, signal } from '@angular/core';

// A standalone editorial sample, not a reading from the lazy-loaded collection.
// Its four contextual glosses are all the language content the home needs.
const WORDS = [
  { zh: '我', pinyin: 'Wǒ', meaning: 'eu' },
  { zh: '喜欢', pinyin: 'xǐhuan', meaning: 'gostar de' },
  { zh: '学习', pinyin: 'xuéxí', meaning: 'estudar; aprender' },
  { zh: '中文', pinyin: 'Zhōngwén', meaning: 'língua chinesa' },
] as const;

@Component({
  selector: 'app-mandarin-preview',
  standalone: true,
  templateUrl: './mandarin-preview.component.html',
  styleUrl: './mandarin-preview.component.scss',
})
export class MandarinPreviewComponent {
  readonly words = WORDS;
  readonly selected = signal<(typeof WORDS)[number]>(WORDS[0]);

  select(word: (typeof WORDS)[number]): void {
    this.selected.set(word);
  }
}
