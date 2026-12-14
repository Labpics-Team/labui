import { colors } from '@labpics/colors';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };
import { themeProfile } from './profile.mjs';

/** The public package compiles immutable graphs; each scope has its own session. */
const graphs = new Map();
function graphFor(theme, contrast) {
  const key = `${theme}/${contrast}`;
  if (graphs.has(key)) return graphs.get(key);
  const profile = themeProfile(theme, contrast);
  const system = colors({ reference: { canvas: profile.background } });
  const canvas = system.surface('canvas');
  const outputs = {};
  for (const [name, color] of Object.entries(profile.roles)) {
    if (!Array.isArray(color)) continue;
    const rgb = color.slice(0, 3);
    if (name === 'label-primary' && contrast === 'more') {
      const opposite = themeProfile(theme === 'light' ? 'dark' : 'light').resolve(name);
      const role = system.role(name, rgb, { domain: { palette: [rgb, opposite.slice(0, 3)] } });
      outputs[name] = role.on(canvas, { contrast: 'wcag22-text' });
    } else {
      outputs[name] = system.fixed(name, rgb).on(canvas, { opacity: color[3] });
    }
  }
  const paint = (name) => outputs[name] ?? paint(profile.roles[name].slice(1));
  const chat = components.chatBubble;
  const bubbles = [chat.roles.incoming, chat.roles.outgoing].map(paint);
  const text = { contrast: contrast === 'more' ? 'wcag22-enhanced-text' : 'wcag22-text' };
  for (const { role, labelRole } of Object.values(chat.colors)) {
    const accent = paint(role);
    const grounds = bubbles.flatMap((bubble) => [
      bubble,
      system.reapply(accent, bubble, { opacity: chat.additional.tintOpacity }),
    ]);
    const label = system.role(labelRole, profile.resolve(role).slice(0, 3));
    outputs[labelRole] = grounds
      .slice(1)
      .reduce((shared, on) => system.reapply(shared, on, text), label.on(grounds[0], text));
  }
  const { bytes, outputs: slots } = system.encode(outputs);
  const graph = {
    bytes,
    outputs: slots,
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
