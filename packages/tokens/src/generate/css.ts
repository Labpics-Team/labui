import profile from '../components.js';
import { cssVarName } from '../domain/alias.js';
import type { ResolvedTokens } from '../domain/build.js';
import { textStyleCssVarName } from '../domain/text-styles.js';
import type { ResolvedAlias, ResolvedToken } from '../domain/token.js';

/**
 * Generate the `:root` stylesheet of `--lab-*` custom properties.
 *
 * Output is deterministic and grouped by scale with header comments. Aliases are
 * emitted as `var()` references to their primitive, never duplicated values, so
 * the three-language split (primitive -> semantic -> component) holds in CSS.
 */
export function generateCss(tokens: ResolvedTokens): string {
  const blocks: string[] = [
    section(
      'Typography — exact authored text roles (text-styles.json)',
      tokens.textStyles.map(
        (token) => `  ${textStyleCssVarName(token.name, token.kind)}: ${token.cssValue};`,
      ),
    ),
    section('Shared loading shape', [
      loaderMask(),
      `  --lab-motion-loader-period: ${profile.button.loader.periodMs}ms;`,
      `  --lab-motion-loader-steps: steps(${profile.button.loader.count});`,
    ]),
    section(
      'Component metrics — shared with native from components.json',
      tokenLines(tokens.components),
    ),
    section('Spacing — linear rem multiplier (root font-size scales all)', [
      ...tokenLines(tokens.spacing),
      ...aliasLines(tokens.spacingAliases),
    ]),
    section('Sizes — габариты контрол-бокса оси размера компонента (rem)', [
      ...tokenLines(tokens.sizes),
      ...aliasLines(tokens.sizesAliases),
    ]),
    section('Radii — Figma ladder translated to rem + full pill', [
      ...tokenLines(tokens.radii),
      ...aliasLines(tokens.radiiAliases),
    ]),
    section('Z-index — semantic layers, gap-spaced', tokenLines(tokens.zIndex)),
    section('Typography — fluid font-size gradient (clamp, no media queries)', [
      ...tokenLines(tokens.fontSizes),
    ]),
    section('Typography — line-height multipliers', tokenLines(tokens.lineHeights)),
    section('Typography — font-weight scale (unitless)', tokenLines(tokens.fontWeights)),
    section(
      'Typography — оптический трекинг (em, парно к кеглям: мелкие разрежены, крупные ужаты)',
      tokenLines(tokens.letterSpacings),
    ),
    section('Typography — мера строки (Bringhurst 45–75ch, 66 идеал)', tokenLines(tokens.measures)),
    section(
      'Typography — семейство шрифта (фолбэк-стек, Geist первым) + OpenType-фичи',
      tokenLines(tokens.fonts),
    ),
    section('Borders — stroke widths (rem)', tokenLines(tokens.strokes)),
    section('Borders — focus ring (width + offset, rem)', tokenLines(tokens.focusRing)),
    // «задача 109», не «#109» — три hex-цифры после решётки читаются сканером
    // no-hardcoded-colour как #RGB-литерал (строка — не комментарий для .ts).
    section(
      'State overlays — фракции color-mix к тинту рецепта D (задача 109)',
      tokenLines(tokens.states),
    ),
    section('Opacity — непрозрачность состояний (unitless доли, задача 13)', [
      ...tokenLines(tokens.opacity),
      ...aliasLines(tokens.opacityAliases),
    ]),
  ];

  return `${header()}\n:root {\n${blocks.join('\n\n')}\n}\n\n${cornerShapeRule()}`;
}

function loaderMask(): string {
  const { size, segment, count } = profile.button.loader;
  const shapes = Array.from(
    { length: count },
    (_, i) =>
      `<rect x="${segment.x}" y="${segment.y}" width="${segment.width}" height="${segment.height}" rx="${segment.radius}" opacity="${(i + 1) / count}" transform="rotate(${(i * 360) / count} ${size / 2} ${size / 2})"/>`,
  ).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${shapes}</svg>`;
  return `  --lab-shape-loader: url("data:image/svg+xml,${encodeURIComponent(svg)}");`;
}

function header(): string {
  return [
    '/*',
    ' * LabUI dimension tokens — GENERATED. Do not edit by hand.',
    ' * Source: packages/tokens/src/config + components.json. Run `pnpm --filter',
    ' * @labpics/ui-tokens build` to regenerate from the authored sources.',
    ' */',
  ].join('\n');
}

/**
 * Форма угла для light-DOM поверхностей (стекло/карточки демо): corner-shape
 * не наследуется, поэтому внутри скоупа правило универсально — на элементах
 * без радиуса это no-op, слои на border-radius: inherit держат ту же форму,
 * что клип панели. Скоуп .lab-scope — opt-in ПОТРЕБИТЕЛЯ (класс на корне его
 * приложения, обычно <html>): дизайн-система не красит чужой DOM хоста.
 * Внутри shadow DOM компонентов форму доставляет LabElement (finalizeStyles)
 * независимо от скоупа — документные правила shadow-границу не пересекают.
 * Без поддержки (не Chromium 139+) свойство игнорируется — обычный радиус.
 */
function cornerShapeRule(): string {
  return [
    '/* Corner shape — superellipse curvature over any border-radius (opt-in scope). */',
    ':where(.lab-scope),',
    ':where(.lab-scope) *,',
    ':where(.lab-scope) *::before,',
    ':where(.lab-scope) *::after {',
    '  corner-shape: superellipse(var(--lab-radius-corner-k, 1.1));',
    '}',
    '',
  ].join('\n');
}

function section(title: string, lines: string[]): string {
  return `  /* ${title} */\n${lines.join('\n')}`;
}

function tokenLines(list: readonly ResolvedToken[]): string[] {
  return list.map((t) => {
    const decl = `  ${cssVarName(t.kind, t.name)}: ${t.cssValue};`;
    return t.description ? `${decl} /* ${t.description} */` : decl;
  });
}

function aliasLines(list: readonly ResolvedAlias[]): string[] {
  return list.map((a) => `  ${cssVarName(a.kind, a.name)}: ${a.cssValue}; /* -> ${a.target} */`);
}
