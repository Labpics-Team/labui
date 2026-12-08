import { colorFamily, createColors } from '@labpics/colors';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };

/** The chromatic Tinted Badge has one pigment and one label across both Lab UI surfaces. */
export function createBadgeTintColors(source, anchor, resolve, contrast, brandOnly = false) {
  const members = Object.fromEntries(
    Object.entries(components.badge.colors)
      .filter(([name, definition]) => definition.anchor && (!brandOnly || name === 'brand'))
      .map(([name, { anchor: pigment }]) => [
        name,
        { color: anchor(pigment), fixed: true, input: name === 'brand' },
      ]),
  );
  const opacity = source.authoredPaints.onFill.tint;
  const variants = {
    'badge-tint-*': { on: 'canvas', as: 'surface', opacity },
    'badge-label-*': {
      on: 'badge-tint-*',
      as: 'text',
      // More uses more of the neutral label's tone and less of the pigment.
      character: {
        strength: contrast === 'more' ? 0.5 : 0.68,
        at: resolve('label-primary').slice(0, 3),
      },
    },
    'raised-tint-*': { paint: 'badge-tint-*', on: 'raised', opacity },
    'raised-label-*': { paint: 'badge-label-*', on: 'raised-tint-*' },
  };
  // The default Fill keeps its Figma paint. A new pigment has no authored
  // foreground: let Colors choose readable, same-polarity text and icons.
  if (brandOnly) {
    variants['badge-fill-*'] = { on: 'canvas', as: 'surface' };
    variants['badge-label-on-*'] = {
      on: 'badge-fill-*',
      as: 'text',
      character: { strength: 0.12, at: resolve('label-static-light-primary').slice(0, 3) },
    };
    variants['badge-icon-on-*'] = {
      on: 'badge-fill-*',
      as: 'graphic',
      character: { strength: 0.32, at: source.authoredPaints.rebrandIconTone },
    };
  }
  return createColors({
    surfaces: {
      canvas: resolve('bg-primary').slice(0, 3),
      raised: resolve('bg-secondary').slice(0, 3),
    },
    palette: {},
    tokens: {},
    families: [
      colorFamily(members, variants, {
        hierarchy: brandOnly ? [['badge-label-on-*', 'badge-icon-on-*']] : [],
      }),
    ],
  });
}

/** Only these outputs are public Badge roles; the other uses constrain the same paint. */
export function badgePaints(values) {
  return Object.fromEntries(
    Object.entries(values)
      .filter(([name]) => name.startsWith('badge-'))
      .map(([name, { rgb, opacity }]) => [name, [...rgb, opacity]]),
  );
}

/** Authored palettes share named anchors; components never duplicate colors. */
function authoredPaletteRoles(palette, theme, contrast, source) {
  return Object.fromEntries(
    Object.values(palette).map(({ anchor, role }) => {
      const definition = source.anchors[anchor];
      if (!definition) throw new TypeError(`Missing palette anchor: ${anchor}`);
      const rgb =
        contrast === 'more' && definition.increased
          ? definition.increased[theme]
          : definition[theme];
      return [role, [...rgb, 1]];
    }),
  );
}
export function authoredAvatarRoles(theme, contrast, source) {
  return authoredPaletteRoles(components.avatar.colors, theme, contrast, source);
}
export function authoredChartRoles(theme, contrast, source) {
  return authoredPaletteRoles(components.charts.colors, theme, contrast, source);
}

/** Keep the author's accent/tint separate from small readable text.
 * One shared source-over recipe preserves each hue on both bubble surfaces;
 * the public Colors evaluator verifies the resulting sRGB8 text contrast.
 */
export function authoredChatRoles(theme, contrast, source, resolve) {
  const profile = components.chatBubble;
  const roles = authoredPaletteRoles(profile.colors, theme, contrast, source);
  const opacity = profile.additional.labelPrimaryMix[contrast][theme];
  const primary = resolve('label-primary');
  for (const { role, labelRole } of Object.values(profile.colors)) {
    roles[labelRole] = [
      ...roles[role]
        .slice(0, 3)
        .map((value, index) => Math.round(primary[index] * opacity + value * (1 - opacity))),
      1,
    ];
  }
  // Bound the brightest possible sRGB media behind the status. Both renderers
  // consume this RGBA role; no component selects its own contrast or opacity.
  roles[profile.status.roles.overlayFill] = [
    ...resolve(profile.status.overlayPaint.baseRole).slice(0, 3),
    profile.status.overlayPaint.opacity[contrast],
  ];
  // Sent and Delivered share the author's single check contour. Their paints
  // must remain distinct even when global secondary labels become fully opaque.
  roles[profile.status.roles.overlaySent] = [
    ...resolve(profile.status.roles.overlay).slice(0, 3),
    profile.status.overlayPaint.sentLabelOpacity,
  ];
  return roles;
}

/** Figma's solid stack has an exact two-valued result. W3C nonseparable Color
 * uses 0.30/0.59/0.11 luminosity (not WCAG luminance); Screen tints text and
 * Normal tints icons.
 * https://www.w3.org/TR/compositing-1/#blendingnonseparable
 */
function solidBadgePaints(name, source, { dodge, tint }) {
  const rgb = source.map((channel) => channel / 255);
  const inverse = 1 - (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11);
  const base = inverse > 0 && inverse >= 1 - dodge ? 1 : 0;
  const rgba = (channels) => [...channels.map((value) => Math.round(value * 255)), 1];
  return {
    [`badge-fill-${name}`]: [...source, 1],
    [`badge-label-on-${name}`]: rgba(rgb.map((value) => base + (1 - base) * value * tint)),
    [`badge-icon-on-${name}`]: rgba(rgb.map((value) => base * (1 - tint) + value * tint)),
  };
}

export function authoredBadgeRoles(theme, contrast, source, anchor, tints) {
  const result = {};
  const { onFill } = source.authoredPaints;
  const rgba = (rgb, opacity = 1) => [...rgb, opacity];
  const neutral = source.authoredPaints.neutral;
  result['badge-base-primary'] = rgba(anchor(neutral.primaryAnchor));
  result['badge-base-inverted'] = rgba(anchor(neutral.invertedAnchor));
  result['badge-base-secondary'] = rgba(
    anchor(neutral.secondaryAnchor),
    contrast === 'more' ? 1 : neutral.secondaryOpacity,
  );
  result['badge-base-tint'] = rgba(anchor(neutral.tintAnchor), neutral.tintOpacity);
  result['badge-base-disabled-fill'] = rgba(
    anchor(neutral.tintAnchor),
    neutral.disabledFillOpacity[contrast][theme],
  );
  result['badge-base-disabled-label'] = rgba(
    anchor(neutral.secondaryAnchor),
    neutral.disabledLabelOpacity[contrast][theme],
  );
  for (const [color, definition] of Object.entries(components.badge.colors)) {
    if (!definition.anchor) {
      for (const [suffix, role] of Object.entries({
        fill: definition.fill,
        'label-on': definition.label,
        'icon-on': definition.label,
        tint: definition.tint,
        label: definition.tintLabel,
      })) {
        result[`badge-${suffix}-${color}`] = `@${role}`;
      }
      continue;
    }
    const solid = solidBadgePaints(color, anchor(definition.anchor), onFill);
    const fill = `badge-fill-${color}`;
    const tint = `badge-tint-${color}`;
    const labelOn = `badge-label-on-${color}`;
    const iconOn = `badge-icon-on-${color}`;
    const label = `badge-label-${color}`;
    result[fill] = solid[fill];
    if (tints) result[tint] = tints[tint];
    result[labelOn] = solid[labelOn];
    result[iconOn] = solid[iconOn];
    if (tints) result[label] = tints[label];
  }
  return result;
}
