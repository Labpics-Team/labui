import profile from '../components.js';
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

  for (const [component, definition] of Object.entries({ button: input.button })) {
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
  for (const [size, metrics] of Object.entries(input.input.sizes)) {
    const name = `input-${size}`;
    dimension('size', name, metrics.height);
    dimension('size', `${name}-content`, metrics.contentHeight);
    dimension('radius', name, metrics.radius);
    dimension('space', `${name}-x`, metrics.paddingX);
    dimension('space', `${name}-y`, metrics.paddingY);
    dimension('font-size', name, metrics.fontSize);
    scalar('font-weight', name, metrics.fontWeight);
    scalar('line-height', name, metrics.lineHeight / metrics.fontSize);
    scalar(
      'letter-spacing',
      name,
      metrics.letterSpacing / metrics.fontSize,
      `${num(metrics.letterSpacing / metrics.fontSize, 6)}em`,
      true,
    );
  }
  const label = input.input.label;
  dimension('font-size', 'input-label', label.fontSize);
  scalar('font-weight', 'input-label', label.fontWeight);
  scalar('line-height', 'input-label', label.lineHeight / label.fontSize);
  dimension('space', 'input-label-x', label.paddingX);
  dimension('space', 'input-label-overhang', label.overhang);
  dimension('space', 'input-helper-gap', input.input.helper.gap);
  dimension('space', 'input-helper-x', input.input.helper.paddingX);
  dimension('stroke', 'input', input.input.strokeWidth);
  dimension('size', 'input-adornment', input.input.adornment.width);
  dimension('size', 'input-icon', input.input.adornment.iconSize);
  dimension('space', 'input-adornment-outer', input.input.adornment.paddingOuter);
  dimension('space', 'input-adornment-inner', input.input.adornment.paddingInner);
  dimension('size', 'textarea', input.textarea.height);
  dimension('font-size', 'textarea-label', input.textarea.labelFontSize);
  dimension('line-height', 'textarea-label', input.textarea.labelLineHeight);
  dimension('space', 'textarea-top', input.textarea.paddingTop);
  dimension('space', 'textarea-bottom', input.textarea.paddingBottom);
  dimension('space', 'textarea-start', input.textarea.paddingStart);
  dimension('space', 'textarea-end', input.textarea.paddingEnd);
  dimension('radius', 'card-surface', input.card.radius);
  dimension('space', 'card-padding', input.card.padding);
  dimension('space', 'card-gap', input.card.gap);
  scalar('shape', 'card-smoothing', input.card.cornerSmoothing);
  dimension('stroke', 'card', input.card.strokeWidth);
  dimension('size', 'card-media', input.card.mediaHeight);
  dimension('space', 'card-caption-gap', input.card.captionGap);
  dimension('space', 'card-text-gap', input.card.textGap);
  dimension('space', 'card-title-gap', input.card.titleGap);
  for (const [family, textRoles] of Object.entries({
    card: input.card.text,
    sheet: input.sheet.typography,
  })) {
    for (const [role, text] of Object.entries(textRoles)) {
      const name = `${family}-${role}`;
      dimension('font-size', name, text.fontSize);
      dimension('line-height', name, text.lineHeight);
      scalar('font-weight', name, text.fontWeight);
      scalar(
        'letter-spacing',
        name,
        text.letterSpacing / text.fontSize,
        `${num(text.letterSpacing / text.fontSize, 6)}em`,
        true,
      );
    }
  }
  dimension('radius', 'sheet-top', input.sheet.topRadius);
  dimension('space', 'sheet-x', input.sheet.paddingX);
  dimension('space', 'sheet-bottom', input.sheet.paddingBottom);
  dimension('space', 'sheet-content-gap', input.sheet.contentGap);
  dimension('space', 'sheet-header-gap', input.sheet.headerGap);
  dimension('size', 'sheet-drag-area', input.sheet.drag.areaHeight);
  dimension('size', 'sheet-drag-width', input.sheet.drag.width);
  dimension('size', 'sheet-drag-height', input.sheet.drag.height);
  dimension('radius', 'sheet-drag', input.sheet.drag.radius);
  dimension('space', 'sheet-drag-top', input.sheet.drag.top);
  dimension('space', 'sheet-drag-center-offset', input.sheet.drag.centerOffset);
  for (const [position, height] of Object.entries(input.sheet.bodyHeights))
    dimension('size', `sheet-body-${position}`, height);
  const snackbar = input.snackbar;
  dimension('radius', 'snackbar', snackbar.radius);
  dimension('space', 'snackbar-start', snackbar.paddingStart);
  dimension('space', 'snackbar-end', snackbar.paddingEnd);
  dimension('space', 'snackbar-y', snackbar.paddingY);
  dimension('space', 'snackbar-action-gap', snackbar.actionGap);
  dimension('space', 'snackbar-label-gap', snackbar.labelGap);
  dimension('font-size', 'snackbar', snackbar.fontSize);
  scalar('font-weight', 'snackbar', snackbar.fontWeight);
  scalar('line-height', 'snackbar', snackbar.lineHeight / snackbar.fontSize);
  dimension('stroke', 'snackbar', snackbar.strokeWidth);
  dimension('size', 'snackbar-timer', snackbar.timer.size);
  const badge = input.badge;
  dimension('size', 'badge', badge.height);
  dimension('size', 'badge-icon', badge.iconSize);
  dimension('radius', 'badge', badge.radius);
  dimension('space', 'badge-x', badge.paddingX);
  dimension('space', 'badge-y', badge.paddingY);
  dimension('space', 'badge-gap', badge.gap);
  dimension('font-size', 'badge', badge.fontSize);
  scalar('font-weight', 'badge', badge.fontWeight);
  scalar('line-height', 'badge', badge.lineHeight / badge.fontSize);
  scalar(
    'letter-spacing',
    'badge',
    badge.letterSpacing / badge.fontSize,
    `${badge.letterSpacing / badge.fontSize}em`,
    true,
  );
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
