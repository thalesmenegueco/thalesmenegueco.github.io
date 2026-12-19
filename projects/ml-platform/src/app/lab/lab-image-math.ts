/** Small RGB rasters, with row-major 8-bit channels. No browser dependencies. */
export interface Raster {
  readonly size: number;
  readonly rgb: Uint8Array;
}

function makeRaster(size: number, pixel: (x: number, y: number) => readonly number[]): Raster {
  const rgb = new Uint8Array(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      rgb.set(pixel(x, y).map(v => Math.round(Math.max(0, Math.min(255, v)))), (y * size + x) * 3);
    }
  }
  return { size, rgb };
}

/** Original synthetic sunset landscape: a known, reproducible dataset. */
export function sampleLandscape(): Raster {
  return makeRaster(64, (x, y) => {
    const sky = [30 + y * 3, 44 + y * 1.4, 95 + y * 1.7];
    if ((x - 44) ** 2 + (y - 19) ** 2 < 81) return [255, 207 + y, 103];
    const ridge = 29 + 5 * Math.sin(x * 0.19) + 4 * Math.cos(x * 0.33);
    const near = 38 + 6 * Math.cos(x * 0.13) + 3 * Math.sin(x * 0.31);
    if (y >= 52) {
      const shimmer = Math.max(0, 13 - Math.abs(x - 44)) * (0.5 + 0.5 * Math.cos(y * 1.7));
      return [33 + shimmer * 7, 82 + shimmer * 5, 115 + shimmer * 3];
    }
    if (y >= near) return [23 + y * 0.45, 64 + y * 0.6, 80 + y * 0.45];
    if (y >= ridge) return [68, 87 + y * 0.5, 126];
    return sky;
  });
}

export function grayscale(source: Raster): Raster {
  return makeRaster(source.size, (x, y) => {
    const i = (y * source.size + x) * 3;
    const v = Math.round((source.rgb[i] + source.rgb[i + 1] + source.rgb[i + 2]) / 3);
    return [v, v, v];
  });
}

/** Round to the closest of 2^bits equally spaced levels, then expand to display bytes. */
export function quantizeChannel(v: number, bits: number): number {
  const max = 2 ** bits - 1;
  return Math.round(Math.round(v * max / 255) * 255 / max);
}

export function quantizeRaster(source: Raster, bits: number): Raster {
  return { size: source.size, rgb: source.rgb.map(v => quantizeChannel(v, bits)) };
}

/** Mask bits 4, 2 and 1 retain the R, G and B channels respectively. */
export function maskChannels(source: Raster, mask: number): Raster {
  return { size: source.size, rgb: source.rgb.map((v, i) => mask & (4 >> (i % 3)) ? v : 0) };
}

/** Exact block partitions for the power-of-two lesson sizes. */
export function reduceRaster(source: Raster, size: number): Raster {
  const block = source.size / size;
  return makeRaster(size, (x, y) => {
    const sums = [0, 0, 0];
    for (let dy = 0; dy < block; dy++) {
      for (let dx = 0; dx < block; dx++) {
        const i = ((y * block + dy) * source.size + x * block + dx) * 3;
        for (let c = 0; c < 3; c++) sums[c] += source.rgb[i + c];
      }
    }
    return sums.map(v => v / (block * block));
  });
}

/** Nearest-neighbor enlargement to the reference size. */
export function expandRaster(source: Raster, size: number): Raster {
  return makeRaster(size, (x, y) => {
    const i = (Math.floor(y * source.size / size) * source.size + Math.floor(x * source.size / size)) * 3;
    return [source.rgb[i], source.rgb[i + 1], source.rgb[i + 2]];
  });
}

/** Per-channel absolute error and mean over all channel samples. Sizes match. */
export function rasterDifference(original: Raster, output: Raster): { image: Raster; mean: number } {
  const rgb = original.rgb.map((v, i) => Math.abs(v - output.rgb[i]));
  return {
    image: { size: original.size, rgb },
    mean: rgb.reduce((sum, v) => sum + v, 0) / rgb.length,
  };
}

export interface BinaryRun {
  readonly value: number;
  readonly length: number;
}

/** 32×32 binary stripes; independently encode each row. */
export function binaryRaster(block: number): Raster {
  return makeRaster(32, (x, y) => {
    const v = ((Math.floor(x / block) + Math.floor(y / 8)) % 2) * 255;
    return [v, v, v];
  });
}

export function encodeBinaryRows(source: Raster): BinaryRun[][] {
  return Array.from({ length: source.size }, (_, y) => {
    const runs: { value: number; length: number }[] = [];
    for (let x = 0; x < source.size; x++) {
      const value = source.rgb[(y * source.size + x) * 3] / 255;
      const last = runs.at(-1);
      if (last?.value === value) last.length++;
      else runs.push({ value, length: 1 });
    }
    return runs;
  });
}

export function decodeBinaryRows(rows: readonly (readonly BinaryRun[])[]): Raster {
  const size = rows.length;
  const pixels = rows.map(row => row.flatMap(run => Array<number>(run.length).fill(run.value * 255)));
  return makeRaster(size, (x, y) => [pixels[y][x], pixels[y][x], pixels[y][x]]);
}
