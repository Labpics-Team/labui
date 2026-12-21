import { describe, expect, it } from 'vitest';
import palette from '../roles.json' with { type: 'json' };
import { scanSource } from './no-literal-colour-fallback.js';

function references(token: string, value: string) {
  return [
    `var(${token}, ${value})`,
    `litVar('${token}', '${value}')`,
    `cssVar("${token}", "${value}")`,
  ];
}

describe('colour role fallbacks', () => {
  const paints = [
    '#fff',
    'currentColor',
    'transparent',
    'Black',
    'BLACK',
    'black',
    'navy',
    'tomato',
    'rebeccapurple',
    'Canvas',
    'CanvasText',
    'ButtonFace',
    'canvas',
    'RGB(0 0 0 / 0.25)',
    'rgb(255 255 255)',
    'hsl(0 0% 0%)',
    'hsla(0, 0%, 0%, 0.5)',
    'oklch(0.5 0.1 200)',
    'device-cmyk(0 0 0 1)',
    'color-mix(in srgb, #fff, #000)',
    'light-dark(#fff, #000)',
    'linear-gradient(#fff, #000)',
    'radial-gradient(#fff, #000)',
    'conic-gradient(#fff, #000)',
  ];

  it('covers every palette role in CSS, Lit and React', () => {
    const missed = Object.values(palette.groups)
      .flat()
      .filter((token) =>
        references(token, 'transparent').some(
          (value) => scanSource('sample', value)[0]?.token !== token,
        ),
      );
    expect(missed).toEqual([]);
  });

  it.each([
    '--lab-label-primary',
    '--lab-fx-shadow-major',
    '--lab-surface-shadow-tint',
    '--lab-overlay-primary',
    '--lab-accent-primary',
    '--lab-neutral-50',
  ])('rejects fixed paint for %s in CSS, Lit and React', (token) => {
    for (const paint of paints) {
      for (const value of references(token, paint)) {
        expect(
          scanSource('sample', value).map((hit) => hit.token),
          value,
        ).toEqual([token]);
      }
    }
  });

  it('leaves token references, dimensions, blend modes and unrelated values alone', () => {
    const allowed = [
      'var(--lab-label-primary)',
      "litVar('--lab-fx-shadow-major')",
      'var(--lab-label-primary, var(--lab-label-secondary))',
      "litVar('--lab-label-primary', '--lab-label-secondary')",
      ...references('--lab-space-xs', '0.25rem'),
      ...references('--lab-radius-s', '0.375rem'),
      ...references('--lab-z-dropdown', '900'),
      ...['screen', 'multiply', 'overlay'].flatMap((mode) => references('--lab-fx-blend', mode)),
      ...['Canvassed', 'Fieldset', 'Marker'].flatMap((name) =>
        references('--lab-label-primary', name),
      ),
      'linear-gradient(#fff, #000)',
      'repeating-linear-gradient(45deg, #fff 0 1px)',
      'var(--lab-space-xs, linear-gradient(#fff, #000))',
      ...['linear', 'radial', 'conic'].map(
        (kind) => `var(--lab-bg-base, repeating-${kind}-gradient(#fff, #000))`,
      ),
    ];
    expect(scanSource('sample', allowed.join(';\n'))).toEqual([]);
  });
});
