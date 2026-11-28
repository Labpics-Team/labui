import { describe, expect, it } from 'vitest';
import profile from '../src/components.json' with { type: 'json' };
import { defaultConfig } from '../src/config/default-config.js';
import { buildTokens } from '../src/domain/build.js';
import { buildComponentTokens } from '../src/domain/components.js';
import { generateDtcg } from '../src/generate/dtcg.js';
import { generate } from '../src/generate/index.js';

describe('Button profile — authored geometry across token formats', () => {
  it('preserves the S/M/L boxes and the separate surface/text insets', () => {
    const { css, dtcg, ts } = generate(defaultConfig);
    const doc = JSON.parse(dtcg);

    for (const [size, height, icon, radius, inset, textInset] of [
      ['s', 36, 20, 9999, 12, 20],
      ['m', 48, 24, 16, 12, 20],
      ['l', 56, 24, 16, 16, 24],
    ] as const) {
      const metrics = profile.button.sizes[size];
      expect(metrics.height).toBe(height);
      expect(metrics.icon).toBe(icon);
      expect(metrics.radius).toBe(radius);
      expect(metrics.paddingX).toBe(inset);
      expect(metrics.paddingX + profile.button.labelPaddingX).toBe(textInset);

      expect(css).toContain(`--lab-size-button-${size}: ${height / 16}rem;`);
      expect(css).toContain(`--lab-space-button-${size}-x: ${inset / 16}rem;`);
      expect(doc.size[`button-${size}`].$value).toEqual({ value: height, unit: 'px' });
      expect(doc.radius[`button-${size}`].$value).toEqual({ value: radius, unit: 'px' });
      expect(ts).toContain(`'size-button-${size}': 'var(--lab-size-button-${size})'`);
      expect(ts).toContain(`'radius-button-${size}': 'var(--lab-radius-button-${size})'`);
    }
  });

  it('retains signed tracking and shadow offsets while emitting opacity as a fraction', () => {
    const { css, dtcg } = generate(defaultConfig);
    const doc = JSON.parse(dtcg);
    expect(css).toContain('--lab-letter-spacing-button-m-description: -0.015625em;');
    expect(css).toContain('--lab-space-button-inner-y: -0.0625rem;');
    expect(css).toContain('--lab-state-button-description-opacity: 72%;');
    expect(doc.state['button-description-opacity'].$value).toBe(0.72);
    expect(doc['line-height']['button-s'].$value).toBeCloseTo(12 / 14, 4);
  });

  it('generates the eight-segment loading mask and timing from the same profile', () => {
    const { css } = generate(defaultConfig);
    const mask = css.match(/--lab-shape-loader: url\("data:image\/svg\+xml,([^"\n]+)"\)/)?.[1];
    expect(mask).toBeDefined();
    const svg = decodeURIComponent(mask ?? '');
    expect(svg).toContain('viewBox="0 0 24 24"');
    expect(svg.match(/<rect /g)).toHaveLength(8);
    expect(svg).toContain('rotate(315 12 12)');
    expect(css).toContain('--lab-motion-loader-period: 800ms;');
    expect(css).toContain('--lab-motion-loader-steps: steps(8);');
  });

  it('rejects a component token that would overwrite an existing scale token', () => {
    const tokens = buildTokens(defaultConfig);
    expect(() =>
      generateDtcg({ ...tokens, components: [...tokens.components, ...tokens.spacing] }),
    ).toThrow('Duplicate component token: space/0');
  });
});

type Profile = typeof profile;

const invalidProfiles: Array<[string, (input: Profile) => void, RegExp]> = [
  [
    'negative height',
    (input) => {
      input.button.sizes.s.height = -1;
    },
    /size\/button-s/,
  ],
  [
    'non-finite inset',
    (input) => {
      input.button.sizes.m.paddingX = Number.NaN;
    },
    /space\/button-m-x/,
  ],
  [
    'infinite line box',
    (input) => {
      input.button.sizes.l.lineHeight = Number.POSITIVE_INFINITY;
    },
    /line-height\/button-l/,
  ],
  [
    'zero font size',
    (input) => {
      input.button.sizes.s.fontSize = 0;
    },
    /font-size\/button-s/,
  ],
  [
    'negative blur',
    (input) => {
      input.button.innerShadow.blur = -1;
    },
    /button-inner-blur/,
  ],
  [
    'opacity above one',
    (input) => {
      input.button.descriptionOpacity = 1.2;
    },
    /\[0, 1\]/,
  ],
  [
    'zero loader size',
    (input) => {
      input.button.loader.size = 0;
    },
    /button.loader.size/,
  ],
  [
    'zero loader period',
    (input) => {
      input.button.loader.periodMs = 0;
    },
    /button.loader.periodMs/,
  ],
  [
    'fractional loader count',
    (input) => {
      input.button.loader.count = 2.5;
    },
    /button.loader.count/,
  ],
  [
    'negative segment radius',
    (input) => {
      input.button.loader.segment.radius = -1;
    },
    /button.loader.segment.radius/,
  ],
];

describe('Button profile — invalid numbers fail before generation', () => {
  it.each(invalidProfiles)('%s', (_name, change, error) => {
    const input = structuredClone(profile);
    change(input);
    expect(() => buildComponentTokens(input)).toThrow(error);
  });
});
