import {
  binaryRaster, decodeBinaryRows, encodeBinaryRows, expandRaster, grayscale,
  maskChannels, quantizeChannel, quantizeRaster, rasterDifference, reduceRaster, sampleLandscape,
} from './lab-image-math';

describe('image experiments', () => {
  const original = sampleLandscape();

  it('produces a reproducible 64×64 RGB raster', () => {
    expect(original.rgb.length).toBe(64 * 64 * 3);
    expect(sampleLandscape().rgb).toEqual(original.rgb);
    expect(new Set(original.rgb).size).toBeGreaterThan(2);
  });

  it('preserves full resolution and averages each block when reducing', () => {
    expect(reduceRaster(original, 64)).toEqual(original);
    const input = { size: 2, rgb: new Uint8Array([0, 0, 0, 100, 0, 0, 0, 100, 0, 100, 100, 0]) };
    expect(reduceRaster(input, 1).rgb).toEqual(new Uint8Array([50, 50, 0]));
    expect(expandRaster(reduceRaster(input, 1), 2).rgb).toEqual(new Uint8Array([50, 50, 0, 50, 50, 0, 50, 50, 0, 50, 50, 0]));
  });

  it('quantizes to the stated number of levels and preserves all 8-bit codes', () => {
    const codes = Array.from({ length: 256 }, (_, i) => i);
    for (let b = 1; b <= 8; b++) {
      expect(new Set(codes.map(v => quantizeChannel(v, b))).size).toBe(2 ** b);
    }
    expect(codes.map(v => quantizeChannel(v, 8))).toEqual(codes);
    expect(quantizeChannel(127, 1)).toBe(0);
    expect(quantizeChannel(128, 1)).toBe(255);
    const gray = grayscale(original);
    expect(gray.rgb[0]).toBe(gray.rgb[1]);
    expect(gray.rgb[1]).toBe(gray.rgb[2]);
    expect(quantizeRaster(gray, 8)).toEqual(gray);
  });

  it('retains only selected RGB channels, including none and all', () => {
    expect(maskChannels(original, 7)).toEqual(original);
    expect(maskChannels(original, 0).rgb.every(v => v === 0)).toBeTrue();
    expect(maskChannels(original, 4).rgb.slice(0, 3)).toEqual(new Uint8Array([original.rgb[0], 0, 0]));
    expect(maskChannels(original, 3).rgb.slice(0, 3)).toEqual(new Uint8Array([0, original.rgb[1], original.rgb[2]]));
  });

  it('decodes every admitted stripe width exactly; long runs compress and alternating pixels expand', () => {
    for (let width = 1; width <= 32; width++) {
      const source = binaryRaster(width);
      const rows = encodeBinaryRows(source);
      expect(decodeBinaryRows(rows)).toEqual(source);
      expect(rows.every(row => row.every(run => run.length >= 1 && run.length <= 32))).toBeTrue();
    }
    expect(encodeBinaryRows(binaryRaster(1)).flat().length * 6).toBe(6144);
    expect(encodeBinaryRows(binaryRaster(32)).flat().length * 6).toBe(192);
  });

  it('measures absolute differences and gets zero only on exact reconstruction', () => {
    const a = { size: 1, rgb: new Uint8Array([1, 2, 3]) };
    const b = { size: 1, rgb: new Uint8Array([4, 2, 0]) };
    expect(rasterDifference(a, b)).toEqual({ image: { size: 1, rgb: new Uint8Array([3, 0, 3]) }, mean: 2 });
    expect(rasterDifference(original, quantizeRaster(original, 8)).mean).toBe(0);
    expect(rasterDifference(original, quantizeRaster(original, 1)).mean).toBeGreaterThan(0);
    expect(rasterDifference(original, expandRaster(reduceRaster(original, 8), 64)).mean).toBeGreaterThan(0);
  });
});
