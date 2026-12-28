import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { PitchAnalysis } from './pitch';
import { analyzeVoice } from './pitch-analysis';
import { buildPitchChart, PLOT } from './pitch-chart';

type AnalysisState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; analysis: PitchAnalysis };

@Component({
  selector: 'app-pitch-contour',
  imports: [DecimalPipe],
  template: `
    <div class="contour" aria-live="polite">
      @switch (state().kind) {
        @case ('loading') {
          <p class="muted">Identificando a altura da voz…</p>
        }
        @case ('error') {
          <p>Não foi possível analisar este áudio neste navegador. Você ainda pode ouvi-lo e tentar outra gravação.</p>
        }
        @case ('ready') {
          @if (chart(); as view) {
            <figure>
              <figcaption><strong>Curva da voz</strong><span>Altura (Hz)</span></figcaption>
              <div class="ends">
                <span>Início <strong>{{ view.firstHz }} Hz</strong></span>
                <span>Fim <strong>{{ view.lastHz }} Hz</strong></span>
              </div>
              <svg viewBox="0 0 480 204" role="img" [attr.aria-label]="'Gráfico de altura da voz ao longo do tempo. ' + view.summary">
                @for (tick of view.yTicks; track tick.y) {
                  <line class="gridline" [attr.x1]="plot.left" [attr.y1]="tick.y" [attr.x2]="plot.right" [attr.y2]="tick.y"/>
                  <text class="tick" [attr.x]="plot.left - 7" [attr.y]="tick.y + 4" text-anchor="end">{{ tick.hz }}</text>
                }
                @for (tick of view.xTicks; track tick.x) {
                  <line class="gridline" [attr.x1]="tick.x" [attr.y1]="plot.top" [attr.x2]="tick.x" [attr.y2]="plot.bottom"/>
                  <text class="tick" [attr.x]="tick.x" [attr.y]="plot.bottom + 20"
                    [attr.text-anchor]="tick.x === plot.left ? 'start' : tick.x === plot.right ? 'end' : 'middle'">{{ tick.seconds | number:'1.0-2' }} s</text>
                }
                @if (showGuides()) {
                  @for (guide of view.guides; track $index) {
                    <path class="voice-line bridge" [attr.d]="guide"/>
                  }
                }
                @for (path of view.paths; track $index) {
                  <path class="voice-line" [attr.d]="path"/>
                }
              </svg>
              @if (view.guides.length) {
                <div class="legend">
                  <span class="key detected">Tom detectado</span>
                  <label class="key">
                    <input type="checkbox" [checked]="showGuides()" (change)="showGuides.set(!showGuides())">
                    <span class="estimated">Mostrar trajeto estimado</span>
                  </label>
                </div>
                @if (showGuides()) {
                  <p class="muted">O tracejado liga os trechos detectados. Ele mostra um caminho possível onde a altura da voz ficou incerta.</p>
                }
              }
              <p>{{ view.summary }}</p>
              <p class="muted">Quanto mais alta a linha, mais aguda a voz.</p>
              <details>
                <summary>Detalhes da detecção</summary>
                <p>Entre a primeira e a última detecção, {{ view.measured }} de {{ view.total }} quadros formaram a linha contínua. Início e fim resumem os extremos detectados.</p>
                <p>As estimativas não entram na contagem. Espaços em branco indicam pausas ou sinal incerto.</p>
              </details>
            </figure>
          } @else {
            <p>Não encontramos um trecho com altura suficientemente clara. Tente sustentar uma vogal por um pouco mais de tempo, em um local silencioso.</p>
          }
        }
      }
    </div>
  `,
  styles: [`
    .contour { margin: 12px 0; padding: 12px; background: var(--lang-panel-bg); border: 1px solid var(--color-border); border-radius: 10px; }
    figure { margin: 0; }
    figcaption { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: .9rem; }
    figcaption span, .muted { color: var(--color-text-muted); font-size: .85rem; }
    svg { display: block; width: 100%; margin-top: 8px; overflow: visible; }
    .gridline { stroke: var(--color-border); stroke-width: 1; }
    .tick { fill: var(--color-text-muted); font-size: 13px; }
    .voice-line { fill: none; stroke: var(--color-study-teal); stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
    .bridge { stroke: var(--color-accent-warm); stroke-dasharray: 6 4; stroke-width: 2; stroke-linecap: butt; }
    .ends { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-top: 12px; font-size: .9rem; }
    .ends strong { color: var(--color-study-teal); }
    .legend { display: flex; flex-wrap: wrap; column-gap: 20px; align-items: center; }
    label.key, summary { font-size: .9rem; cursor: pointer; padding: 10px 0; }
    .key { display: flex; align-items: center; gap: 6px; }
    .key input { order: -1; accent-color: var(--color-study-teal); }
    details { margin-top: 8px; font-size: .9rem; }
    .detected::before, .estimated::before { content: ''; display: inline-block; width: 2rem; border-top: 2px dashed var(--color-accent-warm); margin: 0 .5rem .25rem 0; }
    .detected::before { border-top: 3px solid var(--color-study-teal); margin: 0; }
    p { margin: 8px 0 0; line-height: 1.5; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PitchContourComponent {
  readonly blob = input.required<Blob>();
  readonly state = signal<AnalysisState>({ kind: 'loading' });
  readonly plot = PLOT;
  readonly showGuides = signal(true);
  readonly chart = computed(() => {
    const state = this.state();
    return state.kind === 'ready' ? buildPitchChart(state.analysis) : null;
  });

  constructor() {
    effect(onCleanup => {
      const blob = this.blob();
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      this.state.set({ kind: 'loading' });
      void analyzeVoice(blob, controller.signal).then(analysis => {
        if (!controller.signal.aborted) this.state.set({ kind: 'ready', analysis });
      }, () => {
        if (!controller.signal.aborted) this.state.set({ kind: 'error' });
      });
    });
  }
}
