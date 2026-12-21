import { describe, expect, it } from 'vitest';
import {
  colorAlphaChange,
  colorChannelChange,
  colorChannels,
  colorEditorChange,
  colorEditorView,
  colorFromChannels,
  colorHex,
  colorInGamut,
  colorPlanePixels,
  readColor,
  requireColor,
} from '../src/components/color-picker/contract.js';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/color-picker/index.js';

describe('Color Picker contract', () => {
  it('uses D50 LCH and preserves wide gamut when computing an sRGB preview', () => {
    const red = requireColor('#ff0000');
    expect(red.lch[0]).toBeCloseTo(54.29, 1);
    expect(red.lch[1]).toBeCloseTo(106.84, 1);
    expect(red.lch[2]).toBeCloseTo(40.85, 1);
    const wide = requireColor('color(display-p3 1 0 0 / .5)');
    expect(colorInGamut(wide)).toBe(false);
    expect(colorInGamut(wide, 'p3')).toBe(true);
    expect(colorHex(wide)).toBe('#ff000080');
    expect(wide.css).toContain('display-p3');
    expect(requireColor(colorAlphaChange(wide, 0.2)).css).toContain('display-p3');
    expect(readColor('not a color')).toBeNull();
    expect(readColor('var(--brand)')).toBeNull();
  });
  it.each([
    ['#ff6a00', '#ff6a00', '#ff6a00', 'HEX'],
    ['#ff6a0080', '#ff6a00', '#ff6a0080', 'HEX'],
    ['rgb(255 106 0 / .37)', '#ff6a00', 'rgb(100% 41.568627% 0% / 0.37)', 'CSS'],
    ['rgb(255 106.1 0)', undefined, 'rgb(100% 41.607843% 0% / 1)', 'CSS'],
    ['color(display-p3 1 0.46 0)', undefined, 'color(display-p3 1 0.46 0 / 1)', 'CSS'],
    [
      'color(display-p3 .401 .401 .401 / .37)',
      undefined,
      'color(display-p3 0.401 0.401 0.401 / 0.37)',
      'CSS',
    ],
  ] as const)('offers a lossless editor and honest swatch for %s', (value, swatch, copy, label) => {
    const source = requireColor(value);
    expect(colorEditorView(source, 'hex', source.css)).toEqual({
      swatch,
      field: { label, value: copy },
    });
    const target = requireColor(copy === swatch ? '#1f6ded' : '#1f6ded66');
    expect(colorEditorChange(target, copy)).toBe(source.css);
  });
  it('retains hue at black and channels across all five models', () => {
    const black = requireColor(colorFromChannels('hsb', [240, 75, 0], 1));
    expect(black.hsb[0]).toBeCloseTo(240);
    expect(black.hsb[1]).toBeCloseTo(75);
    expect(colorHex(requireColor(colorChannelChange(black, 'hsb', 2, 100)))).toBe('#4040ff');
    const wide = requireColor('color(rec2020 0 1 0)');
    expect(colorChannels(wide, 'lch')[1].max).toBeGreaterThanOrEqual(wide.lch[1]);
    expect(requireColor(colorChannelChange(wide, 'lch', 0, 70)).lch[1]).toBeCloseTo(wide.lch[1], 4);
    const source = requireColor('#8040c080');
    for (const format of ['hsb', 'hsl', 'lch', 'rgb', 'hex'] as const) {
      const channels = colorChannels(source, format);
      const result = requireColor(colorChannelChange(source, format, 0, channels[0].value));
      expect(result.alpha).toBeCloseTo(source.alpha, 3);
      for (const index of [0, 1, 2] as const)
        expect(result.rgb[index]).toBeCloseTo(source.rgb[index], 3);
    }
  });
  it.each([
    ['rgb(255, 0, 0, 0.2)', 0.2],
    ['rgb(255, 0, 0, 1)', 1],
    ['rgba(255, 0, 0, 0.2)', 0.2],
    ['rgba(255 0 0)', 0.4],
    ['rgba(255 0 0 / 100%)', 1],
    ['hsl(0, 100%, 50%, 0.2)', 0.2],
    ['hsl(0, 100%, 50%, 1)', 1],
    ['hsla(0 100% 50%)', 0.4],
    ['rgb(255 0 0)', 0.4],
    ['lch(54 106 40)', 0.4],
    ['lch(54 106 40 / 0.2)', 0.2],
    ['color(display-p3 1 0 0 / 1)', 1],
    ['color(display-p3 1 0 0)', 0.4],
    ['#f00', 0.4],
    ['#f00f', 1],
    ['#ff0000ff', 1],
    ['#ff000033', 0.2],
    ['transparent', 0],
    ['red', 0.4],
  ] as const)('uses the supplied opacity only when %s specifies it', (text, expected) => {
    const source = requireColor('rgb(0 0 255 / 0.4)');
    const result = requireColor(colorEditorChange(source, text));
    expect(result.alpha).toBeCloseTo(expected, 7);
    expect(result.lch[0]).toBeCloseTo(requireColor(text).lch[0], 5);
  });
  it('draws real gamut differences and alpha-independent LCH planes', () => {
    const color = requireColor('lch(65 70 30)');
    const srgb = colorPlanePixels(color, 'hue', false, false, 60, 30);
    const p3 = colorPlanePixels(color, 'hue', true, false, 60, 30);
    const filled = (pixels: Uint8ClampedArray) =>
      Array.from(pixels)
        .filter((_, i) => i % 4 === 3)
        .filter(Boolean).length;
    expect(filled(p3)).toBeGreaterThan(filled(srgb));
    expect(filled(srgb)).toBeGreaterThan(100);
  });
  it('renders accepted color, model and accessible controls before hydration', () => {
    const out = renderToString(
      html`<lab-color-picker value="#8040c080" format="lch" view="sliders" label="Brand color" readonly></lab-color-picker>`,
    );
    expect(out).toContain('Brand color');
    expect(out).toContain('Lightness');
    expect(out).toContain('Chroma');
    expect(out).toContain('lch(');
    expect(out).toContain('aria-label="Opacity"');
    expect(out).toMatch(/type="range"[^>]*disabled/);
  });
});
