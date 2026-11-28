import profile from '../components.json' with { type: 'json' };
import { num, pxToRem } from './format.js';
import type { ResolvedToken, ScaleKind } from './token.js';

/** Component geometry is shared with native; only this projection knows CSS units. */
export function buildComponentTokens(input: typeof profile = profile): ResolvedToken[] {
  const result: ResolvedToken[] = [];
  const dimension = (kind: ScaleKind, name: string, px: number, signed = false) => {
    assertNumber(px, `${kind}/${name}`, signed);
    result.push({
      kind,
      name,
      numeric: px,
      cssValue: `${num(pxToRem(px))}rem`,
      dtcgType: 'dimension',
    });
  };
  const scalar = (
    kind: ScaleKind,
    name: string,
    value: number,
    cssValue?: string,
    signed = false,
  ) => {
    assertNumber(value, `${kind}/${name}`, signed);
    result.push({
      kind,
      name,
      numeric: value,
      cssValue: cssValue ?? num(value),
      dtcgType: 'number',
    });
  };
  const percentage = (name: string, value: number) => {
    assertNumber(value, `state/${name}`);
    if (value > 1) throw new RangeError(`state/${name} must be in [0, 1]`);
    scalar('state', name, value, `${num(value * 100)}%`);
  };

  for (const [component, definition] of Object.entries(input)) {
    validateLoader(definition.loader);
    scalar('font-weight', component, definition.fontWeight);
    dimension('space', `${component}-label-x`, definition.labelPaddingX);
    dimension('space', `${component}-label-gap`, definition.labelGap);
    percentage(`${component}-description-opacity`, definition.descriptionOpacity);
    for (const [size, metrics] of Object.entries(definition.sizes)) {
      const name = `${component}-${size}`;
      assertPositive(metrics.fontSize, `font-size/${name}`);
      dimension('size', name, metrics.height);
      dimension('size', `${name}-icon`, metrics.icon);
      dimension('radius', name, metrics.radius);
      dimension('space', `${name}-x`, metrics.paddingX);
      dimension('space', `${name}-y`, metrics.paddingY);
      dimension('font-size', name, metrics.fontSize);
      scalar('line-height', name, metrics.lineHeight / metrics.fontSize);
      scalar('font-weight', `${name}-description`, metrics.descriptionFontWeight);
      scalar(
        'letter-spacing',
        `${name}-description`,
        metrics.descriptionLetterSpacing / metrics.fontSize,
        `${num(metrics.descriptionLetterSpacing / metrics.fontSize, 6)}em`,
        true,
      );
      percentage(`${name}-description-accent-plain-opacity`, metrics.descriptionAccentPlainOpacity);
      scalar(
        'letter-spacing',
        name,
        metrics.letterSpacing / metrics.fontSize,
        `${num(metrics.letterSpacing / metrics.fontSize)}em`,
        true,
      );
    }
    for (const [key, value] of Object.entries(definition.fill)) {
      const name = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      percentage(`${component}-${name}`, value);
    }
    for (const [key, value] of Object.entries(definition.innerShadow)) {
      dimension('space', `${component}-inner-${key}`, value, key !== 'blur');
    }
  }
  return result;
}

function assertNumber(value: number, name: string, signed = false): void {
  if (!Number.isFinite(value) || (!signed && value < 0)) {
    throw new RangeError(`${name} must be a ${signed ? '' : 'non-negative '}finite number`);
  }
}

function assertPositive(value: number, name: string): void {
  assertNumber(value, name);
  if (value === 0) throw new RangeError(`${name} must be positive`);
}

function validateLoader(loader: typeof profile.button.loader): void {
  assertPositive(loader.size, 'button.loader.size');
  assertPositive(loader.periodMs, 'button.loader.periodMs');
  assertPositive(loader.count, 'button.loader.count');
  if (!Number.isInteger(loader.count)) {
    throw new RangeError('button.loader.count must be an integer');
  }
  for (const [name, value] of Object.entries(loader.segment)) {
    assertNumber(value, `button.loader.segment.${name}`);
  }
}
