import {
  ProgramWireBuilderV3,
  SURROUND_AVERAGE_V1,
  WCAG22_SC143_TEXT_DEFAULT_V1,
  WCAG22_SC146_TEXT_DEFAULT_V1,
} from '@labpics/colors/program-wire/abi-v3.js';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };
import { themeProfile } from './profile.mjs';

/** The public package compiles immutable graphs; each scope has its own session. */
const graphs = new Map();
function graphFor(theme, contrast) {
  const key = `${theme}/${contrast}`;
  if (graphs.has(key)) return graphs.get(key);
  const profile = themeProfile(theme, contrast);
  const builder = new ProgramWireBuilderV3();
  let id = 1;
  const input = id++;
  const background = id++;
  builder.surfaceInputPort(input).inputSurface(background, input);
  const sources = new Map();
  const paints = new Map();
  const outputs = new Map();
  let primary;
  let primaryOccurrence;
  const colorPaint = (color) => {
    const key = color.join(',');
    if (paints.has(key)) return paints.get(key);
    const rgbKey = color.slice(0, 3).join(',');
    let solid = sources.get(rgbKey);
    if (solid === undefined) {
      const source = id++;
      const target = id++;
      solid = id++;
      builder
        .source(source, color.slice(0, 3))
        .fixedTarget(target, source)
        .solidPaint(solid, target);
      sources.set(rgbKey, solid);
    }
    let paint = solid;
    if (color[3] !== 1) {
      const opacity = id++;
      paint = id++;
      builder.opacityInput(opacity, color[3]).opacityPaint(paint, solid, opacity);
    }
    paints.set(key, paint);
    return paint;
  };
  const adaptive = [];
  const output = (name, paint) => {
    const slot = id++;
    builder.output(slot, paint);
    outputs.set(slot, name);
  };
  if (contrast === 'more') {
    const target = id++;
    primary = id++;
    primaryOccurrence = id++;
    const rgb = profile.resolve('label-primary').slice(0, 3);
    const opposite = themeProfile(theme === 'light' ? 'dark' : 'light').resolve('label-primary');
    builder
      .colorTarget(target, rgb, {
        domain: { palette: [rgb, opposite.slice(0, 3)] },
        referenceAppearance: primaryOccurrence,
      })
      .solidPaint(primary, target);
    adaptive.push(target);
  }
  const surfaces = new Map();
  function surface(paint, on) {
    const key = `${paint}/${on}`;
    if (!surfaces.has(key)) {
      const occurrence = id++;
      const field = id++;
      builder.pointOccurrence(occurrence, paint, on).occurrenceSurface(field, occurrence);
      surfaces.set(key, field);
    }
    return surfaces.get(key);
  }
  for (const [name, value] of Object.entries(profile.roles)) {
    if (!Array.isArray(value)) continue;
    const paint = name === 'label-primary' && primary !== undefined ? primary : colorPaint(value);
    const occurrence = name === 'label-primary' ? (primaryOccurrence ?? id++) : id++;
    const root = id++;
    builder
      .sourceOverOccurrence(occurrence, paint, background, 64, 0.2, SURROUND_AVERAGE_V1)
      .presentationRoot(root, occurrence)
      .presentationTarget(root, occurrence)
      .wcag22VisibleUnary(
        contrast === 'more' && name === 'label-primary',
        id++,
        occurrence,
        WCAG22_SC143_TEXT_DEFAULT_V1,
      );
    output(name, paint);
  }
  const chat = components.chatBubble;
  const bubbles = [chat.roles.incoming, chat.roles.outgoing].map((name) =>
    surface(colorPaint(profile.resolve(name)), background),
  );
  const criterion =
    contrast === 'more' ? WCAG22_SC146_TEXT_DEFAULT_V1 : WCAG22_SC143_TEXT_DEFAULT_V1;
  for (const { role, labelRole } of Object.values(chat.colors)) {
    const rgb = profile.resolve(role).slice(0, 3);
    const target = id++;
    const paint = id++;
    const referenceAppearance = id++;
    builder.colorTarget(target, rgb, { referenceAppearance }).solidPaint(paint, target);
    adaptive.push(target);
    const tint = colorPaint([...rgb, chat.additional.tintOpacity]);
    const grounds = new Set(bubbles.flatMap((bubble) => [bubble, surface(tint, bubble)]));
    for (const on of grounds) {
      const occurrence = on === bubbles[0] ? referenceAppearance : id++;
      const root = id++;
      builder
        .pointOccurrence(occurrence, paint, on)
        .presentationRoot(root, occurrence)
        .presentationTarget(root, occurrence)
        .wcag22VisibleUnary(true, id++, occurrence, criterion);
    }
    output(labelRole, paint);
  }
  builder.composeReference(adaptive, [[input, profile.background]]);
  const graph = {
    bytes: builder.finish(),
    outputs: Object.freeze(Array.from(outputs, ([slot, name]) => Object.freeze({ slot, name }))),
    roles: Object.freeze(
      Object.fromEntries(
        Object.entries(profile.roles).filter(([, value]) => !Array.isArray(value)),
      ),
    ),
    background: Object.freeze([...profile.background]),
    theme,
    contrast,
  };
  graphs.set(key, graph);
  return graph;
}

/** Shared build input for web and native; constructing it does not initialize WASM.
 * Bytes are caller-owned. The cached graph cannot be changed by a consumer.
 */
export function prepareThemeProgram(theme = 'light', contrast = 'normal') {
  const graph = graphFor(theme, contrast);
  return Object.freeze({ ...graph, bytes: graph.bytes.slice() });
}
