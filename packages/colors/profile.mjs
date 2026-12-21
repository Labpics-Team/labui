import {
  authoredAvatarRoles,
  authoredBadgeRoles,
  authoredChartRoles,
  authoredChatRoles,
} from './authored-paints.mjs';
import config from './labui.config.json' with { type: 'json' };

export const THEMES = Object.freeze(Object.keys(config.themes));
export const CONTRASTS = Object.freeze(['normal', 'more']);
const emptyPalette = Object.freeze({});
// Optional Brand Tinted pigment; Fill still follows the common brand.
export const badgeBrandAnchor = 'badge-brand';

export function normalizeThemePalette(palette = emptyPalette) {
  if (Object.prototype.toString.call(palette) !== '[object Object]') {
    throw new TypeError('Expected a palette of named sRGB8 pigments');
  }
  const names = Reflect.ownKeys(palette);
  if (!names.length) return emptyPalette;
  const result = {};
  for (const name of names) {
    if (name !== badgeBrandAnchor && !Object.hasOwn(config.anchors, name)) {
      throw new TypeError(`Unknown LabUI anchor: ${String(name)}`);
    }
    const rgb = palette[name];
    if (!Array.isArray(rgb) || rgb.length !== 3) throw new TypeError(`Expected sRGB8 for ${name}`);
    const channels = [...rgb];
    if (!channels.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
      throw new TypeError(`Expected sRGB8 for ${name}`);
    }
    result[name] = Object.freeze(channels);
  }
  return Object.freeze(result);
}

function anchorColor(source, anchorName, theme, contrast) {
  const anchor = source.anchors[anchorName];
  if (!anchor) throw new TypeError(`Missing LabUI anchor: ${anchorName}`);
  if (Array.isArray(anchor)) return anchor;
  return contrast === 'more' && anchor.increased ? anchor.increased[theme] : anchor[theme];
}

/** Resolve the product's relationships, never colour math. */
export function themeProfile(theme = 'light', contrast = 'normal', source = config) {
  if (!THEMES.includes(theme) || !CONTRASTS.includes(contrast)) {
    throw new TypeError(`Unknown LabUI theme: ${theme}/${contrast}`);
  }
  const anchor = (name, level = contrast) => anchorColor(source, name, theme, level);
  const roles = {};
  for (const [name, value] of Object.entries({ ...source.roles, ...source.themes[theme] })) {
    if (typeof value !== 'object') {
      roles[name] = value;
      continue;
    }
    const labelContrast =
      name.startsWith('label-') || value.increasedOpacity !== undefined ? contrast : 'normal';
    roles[name] = [
      ...anchor(value.anchor, labelContrast),
      labelContrast === 'more' ? (value.increasedOpacity ?? 1) : value.opacity,
    ];
  }
  const roleName = (name, seen = new Set()) => {
    if (seen.has(name)) throw new TypeError(`Cyclic LabUI role: ${name}`);
    seen.add(name);
    const value = roles[name];
    if (typeof value === 'string' && value.startsWith('@')) {
      return roleName(value.slice(1), seen);
    }
    if (value === undefined) throw new TypeError(`Missing LabUI role: ${name}`);
    return name;
  };
  const resolve = (name) => roles[roleName(name)];
  if (contrast === 'more') {
    for (const level of ['secondary', 'tertiary', 'quaternary']) {
      roles[`label-${level}`] = '@label-primary';
    }
    roles['border-strong'] = '@label-primary';
  }
  const badgeTintAnchor = (name) =>
    anchor(
      name === 'brand' && Object.hasOwn(source.anchors, badgeBrandAnchor) ? badgeBrandAnchor : name,
    );
  Object.assign(
    roles,
    authoredBadgeRoles(theme, contrast, source.authoredPaints, anchor, badgeTintAnchor),
    authoredAvatarRoles(anchor),
    authoredChartRoles(anchor),
    authoredChatRoles(contrast, anchor, (name) =>
      anchorColor(config, config.roles[name].anchor, theme, contrast),
    ),
  );
  return {
    theme,
    contrast,
    roles,
    roleName,
    resolve,
    background: resolve('bg-primary').slice(0, 3),
  };
}
