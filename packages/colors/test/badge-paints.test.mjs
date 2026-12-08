import { evaluateWcag22 } from '@labpics/colors';
import components from '@labpics/ui-tokens/components.json' with { type: 'json' };
import { beforeAll, describe, expect, it } from 'vitest';
import { initializeNodeColors } from '../engine.mjs';
import config from '../labui.config.json' with { type: 'json' };
import { themeProfile } from '../profile.mjs';
import { createThemeProgram } from '../program.mjs';
import source from './fixtures/figma-badge-primitives-20261118.json' with { type: 'json' };
import semantic from './fixtures/figma-badge-semantic-20261118.json' with { type: 'json' };

beforeAll(initializeNodeColors);

function rgba(css) {
  const [, r, g, b, opacity = '1'] = /^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+))?\)$/.exec(css);
  return [Number(r), Number(g), Number(b), Number(opacity)];
}

const hex = (rgb) => `#${Buffer.from(rgb).toString('hex')}`;

describe('authored Badge paints', () => {
  for (const theme of ['light', 'dark']) {
    for (const mode of ['normal', 'more']) {
      it(`${theme}/${mode}: keeps fixed pigments and readable tinted labels on both surfaces`, () => {
        const program = createThemeProgram(theme, mode);
        try {
          const css = program.update();
          for (const [name, { anchor }] of Object.entries(components.badge.colors)) {
            if (!anchor) continue;
            const color = config.anchors[anchor];
            const pigment = mode === 'more' ? color.increased[theme] : color[theme];
            const fill = rgba(css[`--lab-badge-fill-${name}`]);
            const tint = rgba(css[`--lab-badge-tint-${name}`]);
            const ink = rgba(css[`--lab-badge-label-${name}`]);
            expect(fill).toEqual([...pigment, 1]);
            expect(tint).toEqual([...pigment, config.authoredPaints.onFill.tint]);
            expect(ink[3]).toBe(1);
            for (const role of ['bg-primary', 'bg-secondary']) {
              const surface = rgba(css[`--lab-${role}`]);
              const background = surface
                .slice(0, 3)
                .map((channel, index) => Math.round(channel + tint[3] * (tint[index] - channel)));
              const assessment = evaluateWcag22(
                hex(ink.slice(0, 3)),
                hex(background),
                'sc-1.4.3-text-default',
              );
              expect(assessment.decision, `${name} on ${role}`).toBe('pass');
              if (mode === 'more') {
                const { foregroundLuminanceQ55, backgroundLuminanceQ55, q55Scale } = assessment;
                const [darker, lighter] = [foregroundLuminanceQ55, backgroundLuminanceQ55].sort(
                  (a, b) => (BigInt(a.lower) < BigInt(b.lower) ? -1 : 1),
                );
                const scale = BigInt(q55Scale);
                expect(
                  20n * BigInt(lighter.lower) + scale,
                  `${name} on ${role}`,
                ).toBeGreaterThanOrEqual(7n * (20n * BigInt(darker.upper) + scale));
              }
            }
          }
        } finally {
          program.dispose();
        }
      });
    }
  }
  it('preserves all four live semantic modes, including compound color/opacity aliases', () => {
    const variables = new Map(semantic.variables.map((variable) => [variable.id, variable]));
    const resolve = (id, mode) => {
      const variable = variables.get(id);
      const collection = semantic.collections.find(
        (collection) => collection.id === variable.collection,
      );
      const modeId =
        collection.modes.find((value) => value.name === mode)?.modeId ?? collection.modes[0].modeId;
      const value = variable.valuesByMode[modeId];
      if (value?.type === 'VARIABLE_ALIAS') return resolve(value.id, mode);
      if (value?.color)
        return { ...resolve(value.color.id, mode), a: resolve(value.opacity.id, mode) / 100 };
      return value;
    };
    const roles = {
      'badge-fill-neutral': 'Backgrounds/Neutral/Inverted',
      'badge-label-on-neutral': 'Labels/Neutral/Inverted/Primary',
      'badge-tint-neutral': 'Neutral/Derivable/6/6@12',
      'badge-label-neutral': 'Labels/Neutral/Primary',
      'badge-label-gray': 'Labels/Neutral/Secondary',
      'badge-base-disabled-label': 'Labels/Neutral/Quaternary',
      'badge-base-disabled-fill': 'Fills/Neutral/Quaternary',
    };
    for (const theme of ['light', 'dark'])
      for (const contrast of ['normal', 'more']) {
        const mode = `${theme === 'light' ? 'Light' : 'Dark'}-mode${contrast === 'more' ? '/IC' : ''}`;
        const profile = themeProfile(theme, contrast);
        for (const [role, name] of Object.entries(roles)) {
          const value = resolve(
            semantic.variables.find((variable) => variable.name === name).id,
            mode,
          );
          const actual = profile.resolve(role);
          expect(actual.slice(0, 3), `${mode}/${role}`).toEqual(
            [value.r, value.g, value.b].map((channel) => Math.round(channel * 255)),
          );
          expect(actual[3], `${mode}/${role}`).toBeCloseTo(value.a, 7);
        }
      }
  });
  it('uses the captured Figma primitives for every theme and contrast mode', () => {
    for (const variable of source.variables) {
      const name = variable.name.split('/').pop().toLowerCase();
      for (const [mode, theme, contrast] of [
        ['7644:0', 'light', 'normal'],
        ['7644:2', 'dark', 'normal'],
        ['7644:3', 'light', 'more'],
        ['7644:4', 'dark', 'more'],
      ]) {
        const c = variable.valuesByMode[mode];
        const actual =
          contrast === 'more' ? config.anchors[name].increased[theme] : config.anchors[name][theme];
        expect(actual).toEqual([c.r, c.g, c.b].map((value) => Math.round(value * 255)));
      }
    }
  });
  it('retains the visible Screen/Normal distinction and the yellow dark-label branch', () => {
    const p = themeProfile('light');
    expect(p.resolve('badge-label-on-orange')).toEqual([255, 255, 255, 1]);
    expect(p.resolve('badge-icon-on-orange')).toEqual([253, 238, 224, 1]);
    expect(p.resolve('badge-label-on-yellow')).toEqual([31, 25, 0, 1]);
    expect(p.resolve('badge-icon-on-yellow')).toEqual([31, 25, 0, 1]);
  });
  it('keeps static tinted surfaces neutral and gray fill different from neutral fill', () => {
    for (const theme of ['light', 'dark']) {
      const p = themeProfile(theme);
      expect(p.resolve('badge-tint-static-dark')).toEqual(p.resolve('badge-base-tint'));
      expect(p.resolve('badge-tint-static-light')).toEqual(p.resolve('badge-base-tint'));
      expect(p.resolve('badge-fill-gray')).not.toEqual(p.resolve('badge-fill-neutral'));
    }
  });
});
