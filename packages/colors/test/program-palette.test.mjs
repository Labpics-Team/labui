import { readFile } from 'node:fs/promises';
import { compileProgramWire, evaluateWcag22 } from '@labpics/colors';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };
import { beforeAll, expect, it } from 'vitest';
import { initializeNodeColors } from '../engine.mjs';
import { normalizeThemePalette, themeProfile } from '../profile.mjs';
import { prepareThemeProgram } from '../program-source.mjs';

beforeAll(initializeNodeColors);

function resolve(source, background = source.background) {
  const runtime = compileProgramWire(source.bytes, 1);
  const result = runtime.updateObserved(
    1n,
    Uint32Array.of(1),
    Uint8Array.from(background),
    1,
    undefined,
    'first-frame',
  );
  try {
    const names = new Map(source.outputs.map(({ slot, name }) => [slot, name]));
    const paints = {};
    const opacities = {};
    for (let i = 0; i < result.outputCount(); i++) {
      const name = names.get(result.outputSlot(i));
      paints[name] = [...result.outputRgb(i)];
      opacities[name] = result.outputOpacity(i);
    }
    return { state: result.state, paints, opacities };
  } finally {
    result.free();
    runtime.free();
  }
}

it.each(['light', 'dark'])(
  'keeps the selected brand label readable on both %s menu surfaces',
  (theme) => {
    const { selectedLabel, list, hover } = components.select.roles;
    const hex = (rgb) => `#${rgb.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
    for (const contrast of ['normal', 'more']) {
      for (const palette of [undefined, { brand: [240, 230, 35] }]) {
        const source = prepareThemeProgram(theme, contrast, palette);
        const { state, paints, opacities } = resolve(source);
        expect(state).toBe('ready');
        const profile = themeProfile(theme, contrast);
        const over = (name, backdrop) => {
          const opacity = opacities[name];
          return paints[name].map((value, i) =>
            Math.round(value * opacity + backdrop[i] * (1 - opacity)),
          );
        };
        const background = over(profile.roleName(list), source.background);
        const highlighted = over(profile.roleName(hover), background);
        const usage = contrast === 'more' ? 'sc-1.4.6-text-default' : 'sc-1.4.3-text-default';
        for (const surface of [background, highlighted]) {
          expect(
            evaluateWcag22(hex(over(selectedLabel, surface)), hex(surface), usage).decision,
          ).toBe('pass');
        }
        if (palette) {
          expect(paints['label-brand-primary']).toEqual(palette.brand);
          const [red, green, blue] = paints[selectedLabel];
          expect(Math.min(red, green)).toBeGreaterThan(blue);
        }
      }
    }
  },
);

it.each(['light', 'dark'])(
  'preserves the tinted Badge surface and makes its label readable in %s',
  (theme) => {
    const hex = (rgb) => `#${Buffer.from(rgb).toString('hex')}`;
    for (const contrast of ['normal', 'more']) {
      const usage = contrast === 'more' ? 'sc-1.4.6-text-default' : 'sc-1.4.3-text-default';
      const authored = themeProfile(theme, contrast);
      for (const palette of [undefined, { teal: [90, 215, 223] }]) {
        const { state, paints, opacities } = resolve(prepareThemeProgram(theme, contrast, palette));
        expect(state).toBe('ready');
        for (const [color, definition] of Object.entries(components.badge.colors)) {
          if (!definition.anchor) continue;
          const tint = `badge-tint-${color}`;
          const label = `badge-label-${color}`;
          const pigment =
            color === 'teal' && palette ? palette.teal : authored.resolve(tint).slice(0, 3);
          expect(paints[tint]).toEqual(pigment);
          expect(paints[`badge-fill-${color}`]).toEqual(pigment);
          expect(opacities[tint]).toBeCloseTo(authored.resolve(tint)[3], 7);
          // Use the less favorable 8-bit rounding of the rendered translucent ground.
          const quantize = theme === 'light' ? Math.floor : Math.ceil;
          for (const role of ['bg-primary', 'bg-secondary']) {
            const ground = paints[role].map((v, i) =>
              quantize(v + (paints[tint][i] - v) * opacities[tint]),
            );
            expect(
              evaluateWcag22(hex(paints[label]), hex(ground), usage).decision,
              `${color} on ${role}`,
            ).toBe('pass');
          }
        }
        if (!palette) {
          const neighbor = theme === 'light' ? 'badge-label-orange' : 'badge-label-teal';
          expect(paints[neighbor]).toEqual(authored.resolve(neighbor).slice(0, 3));
        }
      }
    }
  },
);

it.each(['light', 'dark'])(
  'rebrands only Badge in %s without replacing the global brand',
  (theme) => {
    const terracotta = [163, 70, 0];
    const palette = { brand: [64, 125, 214], teal: [90, 215, 223] };
    const hex = (rgb) => `#${Buffer.from(rgb).toString('hex')}`;
    for (const contrast of ['normal', 'more']) {
      const baseline = resolve(prepareThemeProgram(theme, contrast, palette));
      const override = resolve(
        prepareThemeProgram(theme, contrast, { ...palette, 'badge-brand': terracotta }),
      );
      expect(override.state).toBe('ready');
      expect(baseline.state).toBe('ready');
      expect(baseline.paints['badge-tint-brand']).toEqual(palette.brand);
      expect(override.paints['badge-tint-brand']).toEqual(terracotta);
      const fill = hex(override.paints['badge-fill-brand']);
      expect(override.paints['badge-fill-brand']).toEqual(terracotta);
      expect(
        evaluateWcag22(hex(override.paints['badge-label-on-brand']), fill, 'sc-1.4.3-text-default')
          .decision,
      ).toBe('pass');
      expect(
        evaluateWcag22(
          hex(override.paints['badge-icon-on-brand']),
          fill,
          'sc-1.4.11-graphical-object',
        ).decision,
      ).toBe('pass');
      const changed = Object.keys(baseline.paints).filter(
        (name) => String(baseline.paints[name]) !== String(override.paints[name]),
      );
      expect(changed).toContain('badge-tint-brand');
      expect(changed.every((role) => role.startsWith('badge-') && role.endsWith('-brand'))).toBe(
        true,
      );
      expect(override.opacities).toEqual(baseline.opacities);
    }
    expect(() => normalizeThemePalette({ 'badge-brand': [163, 256, 0] })).toThrow(
      'Expected sRGB8 for badge-brand',
    );
  },
);

it('keeps the custom graphite palette when increased contrast is requested', () => {
  const panel = [66, 66, 66];
  const yellow = [255, 248, 230];
  const { state, paints } = resolve(
    prepareThemeProgram('dark', 'more', { 'surface-dark-secondary': panel, yellow }),
  );
  expect(state).toBe('ready');
  expect(paints['bg-secondary']).toEqual(panel);
  expect(paints['badge-tint-yellow']).toEqual(yellow);
  expect(paints['badge-fill-yellow']).toEqual(yellow);
});

it.each([
  ['light', 'normal', [0, 117, 111]],
  ['light', 'more', [0, 86, 81]],
  ['dark', 'normal', [24, 170, 162]],
  ['dark', 'more', [76, 204, 195]],
])('one named override reaches all mint roles in %s/%s', async (theme, contrast, label) => {
  const source = prepareThemeProgram(theme, contrast, { mint: [24, 170, 162] });
  const { state, paints } = resolve(source);
  expect(state).toBe('ready');
  for (const name of [
    'avatar-fill-mint',
    'badge-fill-mint',
    'chart-series-mint',
    'chat-accent-mint',
  ]) {
    expect(paints[name]).toEqual([24, 170, 162]);
  }
  expect(paints['chat-label-mint']).toEqual(label);
  expect(paints['badge-label-on-mint']).toEqual([255, 255, 255]);
  expect(paints['badge-icon-on-mint']).toEqual([227, 245, 244]);

  const standard = prepareThemeProgram(theme, contrast, {});
  const native = new URL(
    `../../../native/compose/src/commonMain/composeResources/files/colors-${theme}${contrast}.bin`,
    import.meta.url,
  );
  expect(Buffer.compare(standard.bytes, await readFile(native))).toBe(0);
  expect(source.outputs).toEqual(standard.outputs);
  expect(source.roleSlots).toEqual(standard.roleSlots);
  for (const { name, slot } of source.outputs) expect(source.roleSlots[name]).toBe(slot);
  for (const [name, value] of Object.entries(source.roles)) {
    if (typeof value === 'number') expect(source.roleSlots).not.toHaveProperty(name);
    else expect(source.roleSlots[name]).toBe(source.roleSlots[value.slice(1)]);
  }
  expect(source.roles).toEqual(standard.roles);
});

it.each(['light', 'dark'])('keeps settings status and corrective copy legible in %s', (theme) => {
  const { fillRole, labelRole } = components.badge.disabled;
  const hex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  for (const contrast of ['normal', 'more']) {
    const usage = contrast === 'more' ? 'sc-1.4.6-text-default' : 'sc-1.4.3-text-default';
    for (const palette of [undefined, { danger: [246, 142, 58] }]) {
      const { state, paints, opacities } = resolve(prepareThemeProgram(theme, contrast, palette));
      expect(state).toBe('ready');
      const over = (name, background, quantize = Math.round) =>
        paints[name].map((v, i) =>
          quantize(v * opacities[name] + background[i] * (1 - opacities[name])),
        );
      const readable = (name, background, surface) => {
        expect(
          evaluateWcag22(hex(over(name, background)), hex(background), usage).decision,
          `${name} on ${surface} in ${contrast}`,
        ).toBe('pass');
      };
      const badgeRounding = theme === 'light' ? Math.floor : Math.ceil;
      for (const surface of ['bg-primary', 'bg-secondary', 'bg-tertiary']) {
        readable(labelRole, over(fillRole, paints[surface], badgeRounding), surface);
      }
      for (const surface of ['bg-primary', 'bg-secondary']) {
        readable('label-danger', paints[surface], surface);
      }
      if (palette) {
        expect(paints['border-danger-strong']).toEqual(palette.danger);
        const [r, g, b] = paints['label-danger'];
        expect(r).toBeGreaterThan(g);
        expect(g).toBeGreaterThan(b);
      } else if (theme === 'dark' && contrast === 'normal') {
        expect(paints['label-danger']).toEqual(paints['label-danger-primary']);
      }
    }
  }
});

it('does not let a muted badge veto a custom dark panel', () => {
  const panel = [128, 128, 128];
  const baseline = resolve(prepareThemeProgram('dark', 'more')).paints;
  const { state, paints } = resolve(
    prepareThemeProgram('dark', 'more', { 'surface-dark-tertiary': panel }),
  );
  expect(state).toBe('ready');
  expect(paints['bg-tertiary']).toEqual(panel);
  const mutedInk = components.badge.disabled.labelRole;
  expect(paints[mutedInk]).toEqual(baseline[mutedInk]);
});

it('recomputes the authored Badge foreground branch when the pigment crosses it', () => {
  const source = prepareThemeProgram('light', 'more', { mint: [250, 245, 30] });
  const { state, paints } = resolve(source);
  expect(state).toBe('ready');
  expect(paints['badge-fill-mint']).toEqual([250, 245, 30]);
  expect(paints['badge-label-on-mint']).toEqual([30, 29, 4]);
  expect(paints['badge-icon-on-mint']).toEqual([30, 29, 4]);
});

it('uses the chosen pigment from the opposite appearance for the enhanced primary label', () => {
  const source = prepareThemeProgram('light', 'more', { 'paper-text': [255, 255, 255] });
  const { state, paints } = resolve(source, [0, 0, 0]);
  expect(state).toBe('ready');
  expect(paints['label-primary']).toEqual([255, 255, 255]);

  const white = [255, 255, 255];
  const coincident = prepareThemeProgram('light', 'more', { ink: white, 'paper-text': white });
  expect(resolve(coincident, [0, 0, 0]).paints['label-primary']).toEqual(white);
  expect(resolve(coincident, white).state).not.toBe('ready');
});

it('keeps delivery ticks distinct on both bubble grounds while other info uses keep their chosen color', () => {
  const standard = prepareThemeProgram('light', 'more');
  const sameAsSent = [16, 16, 18];
  const custom = prepareThemeProgram('light', 'more', { info: sameAsSent });
  for (const ground of [custom.background, [0, 0, 0]]) {
    const { state, paints } = resolve(custom, ground);
    expect(state).toBe('ready');
    expect(paints['label-info-primary']).toEqual(sameAsSent);
    expect(paints['chat-status-received']).toEqual(
      resolve(standard).paints['chat-status-received'],
    );
    expect(paints['chat-status-overlay-sent']).toEqual(
      resolve(standard).paints['chat-status-overlay-sent'],
    );
  }
  const mint = [24, 170, 162];
  expect(
    resolve(prepareThemeProgram('dark', 'more', { info: mint })).paints['chat-status-received'],
  ).toEqual(mint);
  const reset = prepareThemeProgram('light', 'more', {});
  expect(reset.bytes).toEqual(standard.bytes);
  const { paints } = resolve(reset);
  expect(paints['chat-status-received']).toEqual(paints['label-info-primary']);
  expect(paints['chat-status-sent']).toEqual(paints['label-primary']);
});

it('keeps neutral marks and readable media labels when an ordinary global label changes family', () => {
  for (const [theme, contrast, source, rgb] of [
    ['light', 'normal', 'neutral-label-dark', [170, 0, 20]],
    ['light', 'more', 'ink', [180, 0, 40]],
    ['dark', 'more', 'paper-text', [250, 210, 30]],
  ]) {
    const base = resolve(prepareThemeProgram(theme, contrast)).paints;
    const { state, paints } = resolve(prepareThemeProgram(theme, contrast, { [source]: rgb }));
    expect(state).toBe('ready');
    expect(paints['chat-status-sent']).toEqual(base['chat-status-sent']);
  }
  const base = resolve(prepareThemeProgram('dark', 'more')).paints;
  const { paints } = resolve(prepareThemeProgram('dark', 'more', { paper: [16, 16, 18] }));
  for (const role of [
    'chat-status-overlay-label',
    'chat-status-overlay-sent',
    'chat-status-overlay-fill',
  ]) {
    expect(paints[role]).toEqual(base[role]);
  }
  expect(paints['label-static-light-primary']).toEqual([16, 16, 18]);
});

it('takes an immutable copy of supplied pigments and rejects unknown names or invalid channels', () => {
  const channels = [24, 170, 162];
  const palette = { mint: channels };
  const copy = normalizeThemePalette(palette);
  channels[0] = 0;
  palette.mint = [0, 0, 0];
  expect(copy.mint).toEqual([24, 170, 162]);
  expect(Object.isFrozen(copy) && Object.isFrozen(copy.mint)).toBe(true);
  expect(normalizeThemePalette({})).toBe(normalizeThemePalette());
  for (const invalid of [
    { typo: [0, 0, 0] },
    { constructor: [0, 0, 0] },
    { mint: [0, 0] },
    { mint: [-1, 128, 255] },
    { mint: [1.5, 0, 0] },
    { mint: new Array(3) },
    { mint: '#18aaa2' },
    null,
    new Map(),
  ]) {
    expect(() => prepareThemeProgram('light', 'normal', invalid)).toThrow(TypeError);
  }
});
