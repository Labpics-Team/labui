import { colors } from '@labpics/colors';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };
import oklab from 'colorjs.io/src/spaces/oklab.js';
import srgb from 'colorjs.io/src/spaces/srgb.js';
import config from './labui.config.json' with { type: 'json' };
import {
  CONTRASTS,
  THEMES,
  badgeBrandAnchor,
  normalizeThemePalette,
  themeProfile,
} from './profile.mjs';

/** The public package compiles immutable graphs; each scope has its own session. */
const graphs = new Map();
function chroma(rgb) {
  const [, a, b] = oklab.from(
    srgb,
    rgb.slice(0, 3).map((channel) => channel / 255),
  );
  return Math.hypot(a, b);
}
const tintedBadgeLabels = new Map(
  Object.entries(components.badge.colors)
    .filter(([, color]) => color.anchor)
    .map(([color]) => [`badge-label-${color}`, `badge-tint-${color}`]),
);
const plainPaint = components.chatBubble.status.plainPaint;
const profiles = THEMES.flatMap((theme) =>
  CONTRASTS.map((contrast) => themeProfile(theme, contrast)),
);
const sentCeiling = Math.max(
  ...profiles.map((profile) => chroma(profile.resolve(plainPaint.sentRole))),
);
const receivedFloor = Math.min(
  ...profiles.map((profile) => chroma(profile.resolve(plainPaint.receivedRole))),
);

function buildGraph(theme, contrast, source) {
  const profile = themeProfile(theme, contrast, source);
  const authored = source === config ? profile : themeProfile(theme, contrast);
  const system = colors({ reference: { canvas: profile.background } });
  const canvas = system.surface('canvas');
  const outputs = {};
  const anchors = {};
  const chat = components.chatBubble;
  const mutedBadge = components.badge.disabled;
  const dangerText = 'label-danger';
  // Only an explicit Badge rebrand needs new ink for an opaque Fill.
  const brandFill = Object.hasOwn(source.anchors, badgeBrandAnchor)
    ? system.fixed('badge-fill-brand', profile.resolve('badge-fill-brand').slice(0, 3)).on(canvas)
    : undefined;
  const bubbleRoles = [chat.roles.incoming, chat.roles.outgoing].map((name) =>
    profile.roleName(name),
  );
  for (const [name, color] of Object.entries(profile.roles)) {
    if (
      !Array.isArray(color) ||
      name === mutedBadge.labelRole ||
      name === dangerText ||
      tintedBadgeLabels.has(name)
    )
      continue;
    const rgb = color.slice(0, 3);
    if (brandFill && name === 'badge-fill-brand') {
      outputs[name] = brandFill;
    } else if (brandFill && (name === 'badge-label-on-brand' || name === 'badge-icon-on-brand')) {
      outputs[name] = system.role(name, rgb).on(brandFill, {
        contrast: name === 'badge-label-on-brand' ? 'wcag22-text' : 'wcag22-graphic',
      });
    } else if (name === 'label-primary' && contrast === 'more') {
      const opposite = themeProfile(theme === 'light' ? 'dark' : 'light', 'normal', source)
        .resolve(name)
        .slice(0, 3);
      const palette = rgb.every((channel, i) => channel === opposite[i]) ? [rgb] : [rgb, opposite];
      const role = system.role(name, rgb, { domain: { palette } });
      outputs[name] = role.on(canvas, { contrast: 'wcag22-text' });
    } else if (bubbleRoles.includes(name)) {
      outputs[name] = system
        .fixed(name, authored.resolve(name).slice(0, 3))
        .on(canvas, { opacity: color[3] });
      anchors[name] = rgb;
    } else {
      outputs[name] = system.fixed(name, rgb).on(canvas, { opacity: color[3] });
    }
  }
  const paint = (name) => outputs[profile.roleName(name)];
  const bubbles = [chat.roles.incoming, chat.roles.outgoing].map(paint);
  const text = { contrast: contrast === 'more' ? 'wcag22-enhanced-text' : 'wcag22-text' };
  // Corrective copy uses the raised field surface, not the raw red used for borders.
  outputs[dangerText] = system
    .role(dangerText, profile.resolve(dangerText).slice(0, 3), { prefer: 'hue-and-chroma' })
    .on(paint('bg-secondary'), text);

  // A muted badge is still read as status. Use its authored visible gray as the
  // starting point and move only the ink, not the subdued translucent surface.
  const background = theme === 'light' ? 'bg-secondary' : 'bg-tertiary';
  const over = (rgba, bg, quantize = Math.round) =>
    bg.map((v, i) => quantize(v + (rgba[i] - v) * rgba[3]));
  // Use the authored material as reference; a custom surface may not admit
  // enhanced text contrast and must not invalidate an otherwise good palette.
  const badgeGround = over(
    authored.resolve(mutedBadge.fillRole),
    authored.resolve(background).slice(0, 3),
    // Use the less favorable 8-bit rounding of the rendered translucent ground.
    theme === 'light' ? Math.floor : Math.ceil,
  );
  const badgeInk = over(profile.resolve(mutedBadge.labelRole), badgeGround);
  outputs[mutedBadge.labelRole] = system
    .role(mutedBadge.labelRole, badgeInk, { prefer: 'hue-and-chroma' })
    .on(system.fixed('muted-badge-reference', badgeGround).on(canvas), text);
  // A custom surface must not veto an otherwise valid theme. Keep the chosen
  // pigment and resolve its ink on the two authored surfaces.
  const badgeReferences = ['bg-primary', 'bg-secondary'].map((name) =>
    system.fixed(`tinted-badge-${name}-reference`, authored.resolve(name).slice(0, 3)).on(canvas),
  );
  for (const [label, tint] of tintedBadgeLabels) {
    const grounds = badgeReferences.map((surface) => system.reapply(paint(tint), surface));
    [outputs[label]] = system.role(label, profile.resolve(label).slice(0, 3)).on(grounds, text);
  }
  const select = components.select.roles;
  const list = paint(select.list);
  const activeItem = system.reapply(paint(select.hover), list);
  const brandLabel = system.role(
    select.selectedLabel,
    profile.resolve('label-brand-primary').slice(0, 3),
  );
  [outputs[select.selectedLabel]] = brandLabel.on([list, activeItem], text);
  for (const { role, labelRole } of Object.values(chat.colors)) {
    const accent = paint(role);
    const grounds = bubbles.flatMap((bubble) => [
      bubble,
      system.reapply(accent, bubble, { opacity: chat.additional.tintOpacity }),
    ]);
    const label = system.role(labelRole, profile.resolve(role).slice(0, 3));
    const [body] = label.on(grounds, text);
    outputs[labelRole] = body;
  }
  function statusPaint(output, role, acceptsChroma) {
    const [r, g, b, opacity] = profile.resolve(role);
    const chosen = [r, g, b];
    const original = authored.resolve(role).slice(0, 3);
    const palette = [original];
    if (chosen.some((channel, i) => channel !== original[i]) && acceptsChroma(chroma(chosen))) {
      palette.push(chosen);
    }
    const uses = system.role(output, original, { domain: { palette } }).on(bubbles, {
      opacity,
      contrast: 'wcag22-graphic',
    });
    anchors[output] = palette.at(-1);
    outputs[output] = uses[0];
    return uses;
  }
  const { roles } = chat.status;
  const sent = statusPaint(roles.sent, plainPaint.sentRole, (c) => c <= sentCeiling);
  const received = statusPaint(roles.received, plainPaint.receivedRole, (c) => c >= receivedFloor);
  for (const [index, check] of sent.entries()) system.separate(check, received[index]);
  const { bytes, outputs: slots } = system.encode(outputs, { anchors });
  const roleSlots = Object.fromEntries(slots.map(({ name, slot }) => [name, slot]));
  for (const [name, value] of Object.entries(profile.roles)) {
    if (typeof value !== 'string' || !value.startsWith('@')) continue;
    const slot = roleSlots[profile.roleName(name)];
    if (slot !== undefined) roleSlots[name] = slot;
  }
  return {
    bytes,
    outputs: slots,
    roleSlots: Object.freeze(roleSlots),
    roles: Object.freeze(
      Object.fromEntries(
        Object.entries(profile.roles).filter(([, value]) => !Array.isArray(value)),
      ),
    ),
    background: Object.freeze([...profile.background]),
    theme,
    contrast,
  };
}

/** Shared build input for web and native; constructing it does not initialize WASM.
 * Bytes are caller-owned. The cached graph cannot be changed by a consumer.
 */
export function prepareThemeProgram(theme = 'light', contrast = 'normal', palette = undefined) {
  const pigments = normalizeThemePalette(palette);
  const key = `${theme}/${contrast}`;
  let graph;
  if (Object.keys(pigments).length) {
    graph = buildGraph(theme, contrast, { ...config, anchors: { ...config.anchors, ...pigments } });
  } else {
    if (!graphs.has(key)) graphs.set(key, buildGraph(theme, contrast, config));
    graph = graphs.get(key);
  }
  return Object.freeze({ ...graph, bytes: graph.bytes.slice() });
}
