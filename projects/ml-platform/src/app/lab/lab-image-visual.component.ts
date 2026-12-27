import { ChangeDetectionStrategy, Component, Directive, ElementRef, computed, effect, inject, input } from '@angular/core';
import {
  binaryRaster, decodeBinaryRows, encodeBinaryRows, expandRaster, grayscale,
  maskChannels, quantizeRaster, rasterDifference, reduceRaster, sampleLandscape, type Raster,
} from './lab-image-math';
import type { LabImageMode } from './lab.types';

@Directive({ selector: 'canvas[labRaster]' })
export class LabRasterDirective {
  readonly labRaster = input.required<Raster>();
  private readonly canvas = inject(ElementRef<HTMLCanvasElement>).nativeElement;

  constructor() {
    if (typeof window === 'undefined') return;

    effect(() => {
      const raster = this.labRaster();
      this.canvas.width = raster.size;
      this.canvas.height = raster.size;
      const context = this.canvas.getContext('2d');
      if (!context) return;
      const data = context.createImageData(raster.size, raster.size);
      for (let i = 0; i < raster.size ** 2; i++) {
        data.data.set([raster.rgb[i * 3], raster.rgb[i * 3 + 1], raster.rgb[i * 3 + 2], 255], i * 4);
      }
      context.putImageData(data, 0, 0);
    });
  }
}

const LANDSCAPE = sampleLandscape();
const GRAY = grayscale(LANDSCAPE);
const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export function imageChannelLabel(mask: number): string {
  return ['R', 'G', 'B'].filter((_, i) => mask & (4 >> i)).join(' + ') || 'Nenhum';
}

@Component({
  selector: 'app-lab-image-visual',
  imports: [LabRasterDirective],
  templateUrl: './lab-image-visual.component.html',
  styleUrl: './lab-image-visual.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabImageVisualComponent {
  readonly mode = input.required<LabImageMode>();
  readonly position = input.required<number>();

  readonly model = computed(() => {
    const mode = this.mode();
    const v = this.position();
    let original = LANDSCAPE;
    let output = original;
    let beforeBits = original.size ** 2 * 24;
    let afterBits = beforeBits;
    let outputLabel = 'Imagem modificada';
    let rows: ReturnType<typeof encodeBinaryRows> = [];
    const stats: { label: string; value: string }[] = [];
    const bits = (n: number) => fmt(n) + ' bits';
    switch (mode) {
      case 'image-resolution':
      case 'image-reconstruction': {
        const size = 2 ** v;
        const reduced = reduceRaster(original, size);
        output = expandRaster(reduced, original.size);
        outputLabel = mode === 'image-reconstruction' ? 'Reconstruída (64 × 64)' : 'Amostra ampliada';
        afterBits = size ** 2 * 24;
        stats.push({ label: 'Amostras armazenadas', value: size + ' × ' + size },
          { label: 'Pixels armazenados', value: fmt(size ** 2) });
        break;
      }
      case 'image-depth':
        original = GRAY;
        beforeBits = original.size ** 2 * 8;
        output = quantizeRaster(original, v);
        afterBits = original.size ** 2 * v;
        outputLabel = 'Cinza quantizado';
        stats.push({ label: 'Tons possíveis', value: fmt(2 ** v) },
          { label: 'Tons presentes', value: fmt(new Set(output.rgb).size) });
        break;
      case 'image-rgb':
        output = maskChannels(original, v);
        outputLabel = 'Canais selecionados';
        stats.push(...['R', 'G', 'B'].map((name, i) => ({
          label: name + ' · amostra (x=32, y=16)',
          value: String(output.rgb[(16 * 64 + 32) * 3 + i]),
        })));
        break;
      case 'image-rle': {
        original = binaryRaster(v);
        beforeBits = 32 ** 2;
        rows = encodeBinaryRows(original);
        output = decodeBinaryRows(rows);
        outputLabel = 'Decodificada';
        const count = rows.reduce((sum, row) => sum + row.length, 0);
        afterBits = count * 6;
        stats.push({ label: 'Sequências (runs)', value: fmt(count) },
          { label: 'Bits por sequência', value: '6' });
        break;
      }
      case 'image-lossy':
        output = quantizeRaster(original, v);
        outputLabel = 'RGB quantizado';
        afterBits = original.size ** 2 * 3 * v;
        stats.push({ label: 'Bits por pixel', value: String(3 * v) },
          { label: 'Cores possíveis', value: fmt(2 ** (3 * v)) });
        break;
    }
    const difference = rasterDifference(original, output);
    if (mode !== 'image-rgb') {
      stats.push({ label: 'Dados originais', value: bits(beforeBits) },
        { label: 'Dados após codificação', value: bits(afterBits) },
        { label: 'Variação de tamanho', value: fmt((afterBits / beforeBits - 1) * 100) + '%' });
    }
    if (mode !== 'image-resolution' && mode !== 'image-rgb') {
      stats.push({ label: 'Erro médio por canal (0–255)', value: fmt(difference.mean) });
    }
    return { original, output, outputLabel, difference, stats, rows };
  });

  readonly sampleSize = computed(() => 2 ** this.position());

  readonly levels = computed(() => this.mode() === 'image-depth'
    ? Array.from({ length: 2 ** this.position() }, (_, i) => Math.round(i * 255 / (2 ** this.position() - 1)))
    : []);
}
