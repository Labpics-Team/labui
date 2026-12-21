import type { Background, Contrast, Theme } from './runtime.mjs';

/**
 * Named overrides of labui.config.json anchors, plus the optional Brand Tinted-only
 * `badge-brand` pigment. An sRGB8 triple applies to every appearance.
 */
export type ThemePalette = Readonly<Record<string, readonly [number, number, number]>>;

export interface PreparedThemeProgram {
  /** Colors Program wire ABI v3. Each call returns its own byte buffer. */
  readonly bytes: Uint8Array;
  readonly outputs: readonly Readonly<{ slot: number; name: string }>[];
  /** Every physical paint and its semantic aliases refer to the same output slot. */
  readonly roleSlots: Readonly<Record<string, number>>;
  /** Aliases begin with @; numbers are non-colour profile values. */
  readonly roles: Readonly<Record<string, string | number>>;
  readonly background: Background;
  readonly theme: Theme;
  readonly contrast: Contrast;
}

/** Build-time input shared by JS and native. No WASM initialization is required. */
export function prepareThemeProgram(
  theme?: Theme,
  contrast?: Contrast,
  palette?: ThemePalette,
): PreparedThemeProgram;
