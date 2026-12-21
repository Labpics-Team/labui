import { describe, expect, it } from 'vitest';
import {
  canonicalZLevels,
  cssArtifactSources,
  materialsZIndexLiterals,
  scanZIndexSource,
  scanZIndexSurface,
} from './no-magic-zindex.js';

describe('component stacking', () => {
  const scale = canonicalZLevels();

  it('uses the same named layers in Lit and React, including shared styles', () => {
    const { violations, core, react } = scanZIndexSurface(scale);
    expect(violations).toEqual([]);
    expect(react).toEqual(core);

    // Check both renderers against the intended roles, not just against each other.
    for (const component of ['dialog', 'sheet']) {
      expect(core.get(component), component).toEqual(
        new Set(['--lab-z-modal', '--lab-z-modal-underlay']),
      );
    }
    for (const component of ['menu', 'select', 'combobox']) {
      expect(core.get(component), component).toEqual(new Set(['--lab-z-dropdown']));
    }
    expect(core.get('tooltip')).toEqual(new Set(['--lab-z-tooltip']));
  });

  it('keeps menus below the scrim, the panel above it and tooltips on top', () => {
    const order = ['dropdown', 'modal-underlay', 'modal', 'tooltip'].map((role) =>
      scale.get(`--lab-z-${role}`),
    );
    for (let i = 1; i < order.length; i++) expect(order[i]).toBeGreaterThan(order[i - 1] as number);
  });

  it('follows renamed CSS artifacts to the styles their producer exports', () => {
    expect(
      cssArtifactSources(`
      import { sharedCss as paint } from '../src/components/field/appearance.js';
      writeFileSync(join(dist, 'choice.css'), paint);
      writeFileSync(join(dist, 'ignored.json'), paint);
    `),
    ).toEqual(new Map([['choice.css', '../src/components/field/appearance.js']]));
  });

  it('keeps the private material planes local', () => {
    expect([...new Set(materialsZIndexLiterals())]).toEqual([-3, -2, -1, 2]);
  });

  it('allows canonical fallbacks but not independent numbers or arithmetic on a layer', () => {
    for (const [name, value] of scale) {
      const css = `.x { z-index: var(${name}, ${value}) }`;
      const lit = `z-index: \${litVar('${name}', '${value}')};`;
      const react = `const style = { zIndex: 'var(${name})' };`;
      for (const [file, valid, invalid] of [
        ['c.css', css, `.x { z-index: calc(var(${name}) + 1) }`],
        ['c.ts', lit, `z-index: ${value};`],
        ['c.tsx', react, `const style = { zIndex: ${value} };`],
      ] as const) {
        expect(scanZIndexSource(file, valid, scale), valid).toEqual([]);
        expect(scanZIndexSource(file, invalid, scale), invalid).toMatchObject([
          { rule: 'magic-zindex' },
        ]);
      }
    }
  });

  it.each([
    ['p.css', '.x { z-index: var(--lab-space-md, 1rem); }', 'wrong-family'],
    ['p.ts', "z-index: ${litVar('--lab-space-md', '900')};", 'wrong-family'],
    ['p.css', '.x { z-index: var(--lab-z-ghost); }', 'unknown-z-level'],
    ['p.css', '.x { z-index: 9999 }', 'magic-zindex'],
    ['p.ts', 'const css = ".x { \\x7a\\x2dindex: 9999; }";', 'magic-zindex'],
  ])('rejects invalid layers in %s: %s', (file, source, rule) => {
    expect(scanZIndexSource(file, source, scale)).toMatchObject([{ rule }]);
  });

  it('ignores comments, property reads, runtime placement and CSS keywords', () => {
    expect(
      scanZIndexSource(
        'c.tsx',
        `
      // zIndex: 9999;
      const z = getComputedStyle(el).zIndex;
      const s = { zIndex: layerVar };
    `,
        scale,
      ),
    ).toEqual([]);
    expect(
      scanZIndexSource(
        'p.css',
        `
      /* z-index: 9999; */
      .a { z-index: var(--z-index); }
      .b { z-index: auto; }
      .c { z-index: inherit; }
    `,
        scale,
      ),
    ).toEqual([]);
  });

  it('allows integer layers only on descendants of an isolated context', () => {
    const isolated = '.surface { isolation: isolate; }';
    for (const selector of ['.surface > .paint', '.surface .label']) {
      expect(scanZIndexSource('p.css', `${isolated} ${selector} { z-index: -2; }`, scale)).toEqual(
        [],
      );
    }
    for (const source of [
      '.surface > .paint { z-index: -2; }',
      `${isolated} .other { z-index: 1; }`,
      '.surface { isolation: isolate; z-index: 1; }',
      `${isolated} .surface .paint, .outside { z-index: 1; }`,
      `${isolated} .surface + .outside { z-index: 1; }`,
      `${isolated} .surface ~ .outside { z-index: 1; }`,
      '@media (min-width: 1px) { .surface { isolation: isolate; } } .surface .paint { z-index: 1; }',
      `${isolated} .surface .paint { z-index: calc(var(--lab-z-modal) + 1); }`,
    ]) {
      expect(scanZIndexSource('p.css', source, scale), source).toMatchObject([
        { rule: 'magic-zindex' },
      ]);
    }
  });
});
