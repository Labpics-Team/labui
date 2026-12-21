import { colorPickerProfile } from '@labpics/ui-tokens';
import {
  type ColorObject,
  ColorSpace,
  HSL,
  HSV,
  LCH,
  P3,
  type ParseOptions,
  REC_2020,
  parse,
  sRGB,
  serialize,
  to,
} from 'colorjs.io/fn';

for (const space of [sRGB, HSL, HSV, LCH, P3, REC_2020]) ColorSpace.register(space);
export type LabColorFormat = 'hex' | 'rgb' | 'hsb' | 'hsl' | 'lch';
export type LabColorView = 'grid' | 'spectrum' | 'sliders';
export interface LabColorChangeDetails {
  value: string;
}
export type ColorTriplet = readonly [number, number, number];
export interface ColorState {
  css: string;
  alpha: number;
  rgb: ColorTriplet;
  hsb: ColorTriplet;
  hsl: ColorTriplet;
  lch: ColorTriplet;
}
export interface LabColorPickerMessages {
  title: string;
  grid: string;
  spectrum: string;
  sliders: string;
  model: string;
  hue: string;
  saturation: string;
  brightness: string;
  lightness: string;
  chroma: string;
  red: string;
  green: string;
  blue: string;
  alpha: string;
  close: string;
  eyedrop: string;
  eyedropUnavailable: string;
  invalid: string;
  outsideSrgb: string;
  p3: string;
  rec2020: string;
}
export function colorPickerMessages(
  locale = 'en-US',
  overrides: Partial<LabColorPickerMessages> = {},
): LabColorPickerMessages {
  return {
    ...(locale.toLowerCase().startsWith('ru')
      ? {
          title: 'Цвета',
          grid: 'Палитра',
          spectrum: 'Спектр',
          sliders: 'Ползунки',
          model: 'Модель цвета',
          hue: 'Тон',
          saturation: 'Насыщенность',
          brightness: 'Яркость',
          lightness: 'Светлота',
          chroma: 'Цветность',
          red: 'Красный',
          green: 'Зелёный',
          blue: 'Синий',
          alpha: 'Непрозрачность',
          close: 'Закрыть редактор цвета',
          eyedrop: 'Выбрать цвет с экрана',
          eyedropUnavailable: 'Пипетка недоступна в этом браузере',
          invalid: 'Введите допустимый цвет.',
          outsideSrgb: 'Цвет выходит за sRGB; значение сохранено.',
          p3: 'Показать P3',
          rec2020: 'Показать Rec. 2020',
        }
      : {
          title: 'Colors',
          grid: 'Grid',
          spectrum: 'Spectrum',
          sliders: 'Sliders',
          model: 'Color model',
          hue: 'Hue',
          saturation: 'Saturation',
          brightness: 'Brightness',
          lightness: 'Lightness',
          chroma: 'Chroma',
          red: 'Red',
          green: 'Green',
          blue: 'Blue',
          alpha: 'Opacity',
          close: 'Close color editor',
          eyedrop: 'Pick a screen color',
          eyedropUnavailable: 'EyeDropper is unavailable in this browser',
          invalid: 'Enter a valid color.',
          outsideSrgb: 'Outside sRGB; the original color is preserved.',
          p3: 'Show P3',
          rec2020: 'Show Rec. 2020',
        }),
    ...overrides,
  };
}
export const colorFormats: readonly LabColorFormat[] = ['hsb', 'hsl', 'lch', 'rgb', 'hex'];
export const colorViews: readonly LabColorView[] = ['grid', 'spectrum', 'sliders'];
export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));
export const colorNumber = (value: number): string => String(Number(value.toFixed(2)));
const colorCoordinate = (value: number): string => String(Number(value.toFixed(8)));
const serializeColor = (color: ColorObject, alpha?: true): string =>
  serialize(color, { precision: 8, alpha });
const coordinates = (color: ColorObject, space: ColorSpace): ColorTriplet => {
  const v = to(color, space).coords;
  return [Number(v[0] ?? 0), Number(v[1] ?? 0), Number(v[2] ?? 0)];
};
/** Concrete CSS colors only. Values retain their source gamut and alpha. */
export function readColor(value: string): ColorState | null {
  return readColorWithAlpha(value);
}
function readColorWithAlpha(value: string, implicitAlpha?: number): ColorState | null {
  try {
    const text = value.trim();
    if (!text) return null;
    const parseMeta: NonNullable<ParseOptions['parseMeta']> = {};
    const parsed = parse(text, implicitAlpha === undefined ? undefined : { parseMeta });
    if (
      !parsed.coords.every((n) => n === null || Number.isFinite(n)) ||
      !Number.isFinite(parsed.alpha ?? 1)
    )
      return null;
    const suppliedAlpha = parsed.alpha ?? 1;
    // The parser knows whether a functional color supplied an alpha argument.
    // Hex has no argument metadata; its four/eight digits encode alpha directly.
    // Non-opaque named colors (transparent) also supply their own alpha.
    const explicitAlpha =
      suppliedAlpha !== 1 ||
      Object.hasOwn(parseMeta, 'alphaType') ||
      (parseMeta.formatId === 'hex' && (text.length === 5 || text.length === 9));
    const alpha = clamp(explicitAlpha ? suppliedAlpha : (implicitAlpha ?? suppliedAlpha));
    const color = { ...parsed, alpha };
    let hsb = coordinates(color, HSV);
    let hsl = coordinates(color, HSL);
    if (parsed.spaceId === 'hsl') {
      hsl = [
        Number(parsed.coords[0] ?? 0),
        Number(parsed.coords[1] ?? 0),
        Number(parsed.coords[2] ?? 0),
      ];
      hsb = [hsl[0], hsl[2] === 0 ? (200 * hsl[1]) / (100 + hsl[1]) : hsb[1], hsb[2]];
    }
    return {
      css: serializeColor(color),
      alpha,
      rgb: coordinates(color, sRGB),
      hsb,
      hsl,
      lch: coordinates(color, LCH),
    };
  } catch {
    return null;
  }
}
/** Initial selected color data, independent of theme paint roles. */
/** Initial editable data; component chrome always uses semantic colour roles. */
export const defaultColor = colorPickerProfile.defaultValue;
/** Parse authored constants at their boundary; editable text uses readColor instead. */
export function requireColor(value: string): ColorState {
  const state = readColor(value);
  if (!state) throw new TypeError(`Invalid concrete color: ${value}`);
  return state;
}
export const defaultColorState = requireColor(defaultColor);
export function colorHex(state: ColorState, includeAlpha = state.alpha < 1): string {
  const channels = [...state.rgb, ...(includeAlpha ? [state.alpha] : [])];
  return `#${channels
    .map((value) =>
      Math.round(clamp(value) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}
export function colorInGamut(
  state: ColorState,
  space: 'srgb' | 'p3' | 'rec2020' = 'srgb',
): boolean {
  const values =
    space === 'srgb'
      ? state.rgb
      : coordinates(
          { space: LCH, coords: [...state.lch], alpha: state.alpha },
          space === 'p3' ? P3 : REC_2020,
        );
  return values.every((value) => value >= -0.00001 && value <= 1.00001);
}
export function colorFromChannels(
  format: LabColorFormat,
  values: ColorTriplet,
  alpha: number,
): string {
  const a = colorCoordinate(clamp(alpha));
  if (format === 'lch')
    return `lch(${colorCoordinate(clamp(values[0], 0, 100))} ${colorCoordinate(Math.max(0, values[1]))} ${colorCoordinate(clamp(values[2], 0, 360))} / ${a})`;
  if (format === 'rgb' || format === 'hex')
    return `rgb(${values.map((v) => colorCoordinate(clamp(v, 0, 255))).join(' ')} / ${a})`;
  const [h, s, third] = values;
  const hsl: ColorTriplet =
    format === 'hsb'
      ? third === 0
        ? [h, (100 * s) / (200 - s), 0]
        : coordinates(
            { space: HSV, coords: [clamp(h, 0, 360), clamp(s, 0, 100), clamp(third, 0, 100)] },
            HSL,
          )
      : values;
  return `hsl(${colorCoordinate(clamp(h, 0, 360))} ${colorCoordinate(clamp(hsl[1], 0, 100))}% ${colorCoordinate(clamp(hsl[2], 0, 100))}% / ${a})`;
}
function exactSwatch(state: ColorState): string | undefined {
  const hex = colorHex(state, false);
  // Selecting a swatch preserves opacity, so only its color must round-trip.
  return serializeColor({ ...parse(hex), alpha: state.alpha }) === state.css ? hex : undefined;
}
function editorField(state: ColorState, format: 'hex' | 'lch', swatch?: string) {
  if (format === 'lch')
    return { label: 'LCH', value: `lch(${state.lch.map(colorNumber).join(' ')})` };
  if (swatch) {
    const hex = colorHex(state);
    if (hex === swatch || serializeColor(parse(hex)) === state.css)
      return { label: 'HEX', value: hex };
  }
  // A copied CSS value carries its opacity even into a field with a different opacity.
  return { label: 'CSS', value: serializeColor(parse(state.css), true) };
}
export function colorEditorText(state: ColorState, format: 'hex' | 'lch'): string {
  return editorField(state, format, exactSwatch(state)).value;
}
/** @internal The selected swatch and the editable representation describe the same accepted color. */
export function colorEditorView(state: ColorState | null, format: LabColorFormat, value: string) {
  const swatch = state ? exactSwatch(state) : undefined;
  const field =
    format === 'hex' || format === 'lch'
      ? state
        ? editorField(state, format, swatch)
        : { label: format.toUpperCase(), value }
      : undefined;
  return { field, swatch };
}
/** Opacity has its own editor; a pasted explicit alpha still takes precedence. */
export function colorEditorChange(state: ColorState, text: string): string {
  return readColorWithAlpha(text, state.alpha)?.css ?? text;
}
export interface ColorChannelSpec {
  key: keyof LabColorPickerMessages;
  value: number;
  max: number;
  step: number;
  index: number;
}
export function colorChannels(
  state: ColorState,
  format: LabColorFormat,
): readonly [ColorChannelSpec, ColorChannelSpec, ColorChannelSpec] {
  const values: ColorTriplet =
    format === 'rgb' || format === 'hex'
      ? [clamp(state.rgb[0]) * 255, clamp(state.rgb[1]) * 255, clamp(state.rgb[2]) * 255]
      : state[format];
  const keys: readonly [
    keyof LabColorPickerMessages,
    keyof LabColorPickerMessages,
    keyof LabColorPickerMessages,
  ] =
    format === 'lch'
      ? ['lightness', 'chroma', 'hue']
      : format === 'rgb' || format === 'hex'
        ? ['red', 'green', 'blue']
        : ['hue', 'saturation', format === 'hsb' ? 'brightness' : 'lightness'];
  const max: ColorTriplet =
    format === 'lch'
      ? [100, Math.max(150, Math.ceil(state.lch[1])), 360]
      : format === 'rgb' || format === 'hex'
        ? [255, 255, 255]
        : [360, 100, 100];
  const channel = (index: 0 | 1 | 2): ColorChannelSpec => ({
    key: keys[index],
    value: values[index],
    max: max[index],
    step: format === 'lch' ? 0.1 : 1,
    index,
  });
  return [channel(0), channel(1), channel(2)];
}
export function colorChannelChange(
  state: ColorState,
  format: LabColorFormat,
  index: number,
  value: number,
): string {
  if (index !== 0 && index !== 1 && index !== 2) throw new RangeError('Invalid color channel');
  const channels = colorChannels(state, format).map((channel) => channel.value) as [
    number,
    number,
    number,
  ];
  channels[index] = value;
  return colorFromChannels(format, channels, state.alpha);
}
export function colorAlphaChange(state: ColorState, alpha: number): string {
  return serializeColor({ ...parse(state.css), alpha: clamp(alpha) });
}
/** Alpha over a theme-independent checker made from the shared static color roles. */
export function colorAlphaGradient(state: ColorState): string {
  return `linear-gradient(to right, transparent, ${colorAlphaChange(state, 1)}),repeating-conic-gradient(var(--lab-fill-static-dark-tertiary) 0 25%,transparent 0 50%) 0 / var(--lab-space-2) var(--lab-space-2),var(--lab-bg-static-light)`;
}
export function colorChannelGradient(
  state: ColorState,
  format: LabColorFormat,
  index: number,
): string {
  if (index !== 0 && index !== 1 && index !== 2) throw new RangeError('Invalid color channel');
  const channel = colorChannels(state, format)[index];
  const stops = Array.from({ length: 13 }, (_, i) =>
    colorChannelChange(state, format, index, (channel.max * i) / 12),
  );
  return `linear-gradient(to right, ${stops.join(', ')})`;
}
export function colorLchPoint(
  state: ColorState,
  plane: 'lightness' | 'hue',
  x: number,
  y: number,
): string {
  const [l, , h] = state.lch;
  return colorFromChannels(
    'lch',
    [
      plane === 'lightness' ? clamp(x) * 100 : l,
      (1 - clamp(y)) * 150,
      plane === 'hue' ? clamp(x) * 360 : h,
    ],
    state.alpha,
  );
}
/** Raster preview only; selection always keeps the unrounded LCH coordinates. */
export function colorPlanePixels(
  state: ColorState,
  plane: 'lightness' | 'hue',
  showP3: boolean,
  showRec2020: boolean,
  width: number,
  height: number,
  target: 'srgb' | 'p3' = 'srgb',
): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const output = target === 'p3' ? P3 : sRGB;
  const gamut = showRec2020 ? REC_2020 : showP3 ? P3 : sRGB;
  const source = { space: LCH, coords: [0, 0, 0] as [number, number, number], alpha: 1 };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      source.coords[0] = plane === 'lightness' ? (x / (width - 1)) * 100 : state.lch[0];
      source.coords[1] = (1 - y / (height - 1)) * 150;
      source.coords[2] = plane === 'hue' ? (x / (width - 1)) * 360 : state.lch[2];
      const admitted = gamut.from(LCH, source.coords);
      if (!admitted.every((n) => n !== null && n >= -0.00001 && n <= 1.00001)) continue;
      const rgb = output === gamut ? admitted : output.from(LCH, source.coords);
      const i = (y * width + x) * 4;
      pixels[i] = clamp(rgb[0] ?? 0) * 255;
      pixels[i + 1] = clamp(rgb[1] ?? 0) * 255;
      pixels[i + 2] = clamp(rgb[2] ?? 0) * 255;
      pixels[i + 3] = 255;
    }
  return pixels;
}
