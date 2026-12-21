import { globSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanSource } from './no-hardcoded-colour.js';
import { repoRoot, scanSource as scanFallbacks } from './no-literal-colour-fallback.js';

const files = globSync(['packages/**/*.{ts,tsx,css}', 'apps/docs/**/*.{ts,tsx,css}'], {
  cwd: repoRoot,
  exclude: [
    '**/node_modules/**',
    '**/dist/**',
    '**/src/generated/**',
    'packages/colors/test/no-literal-colour-fallback.ts',
    'packages/colors/test/no-literal-colour-fallback.test.ts',
  ],
})
  .map((path) => path.replaceAll('\\', '/'))
  .sort();

function scan(file: string, source: string) {
  const fallbacks = scanFallbacks(file, source);
  // Demo chrome has its own palette, but uses the same elevation as components.
  if (
    file.startsWith('apps/docs/') &&
    !(file.startsWith('apps/docs/src/') && file.endsWith('.css'))
  )
    return fallbacks;
  if (
    file.endsWith('.test.ts') ||
    basename(file).startsWith('_') ||
    file.endsWith('test/no-hardcoded-colour.ts') ||
    file.endsWith('test/consumed-contract.ts')
  )
    return fallbacks;
  return fallbacks.concat(scanSource(file, source));
}

it('uses theme colours, role fallbacks and elevation across components and demos', () => {
  const violations = files.flatMap((file) =>
    scan(file, readFileSync(resolve(repoRoot, file), 'utf8')),
  );
  expect(violations).toEqual([]);
});

describe('elevation', () => {
  it.each([
    /^packages\/core\/src\/.*\.ts$/,
    /^packages\/react\/src\/.*\.tsx$/,
    /^packages\/react\/src\/.*\.css$/,
    /^apps\/docs\/src\/.*\.css$/,
  ])('checks a shadow after a transition regardless of formatting in %s', (pattern) => {
    const file = files.find(
      (path) => pattern.test(path) && !path.endsWith('.test.ts') && !basename(path).startsWith('_'),
    );
    if (!file) throw new Error(`No source matches ${pattern}`);
    const render = (value: string) =>
      file.endsWith('.css') ? value : `const styles = css\`${value}\`;`;
    const role = 'var(--lab-elevation-resting)';
    for (const gap of [' ', '\n', '/* comment */']) {
      const rule = (shadow: string) =>
        render(`.x{transition: box-shadow 200ms ease;${gap}box-shadow:${gap}${shadow}}`);
      expect(scan(file, rule(role))).toEqual([]);
      for (const shadow of [
        '0 2px 6px var(--lab-label-primary)',
        'var(--lab-fx-shadow-minor)',
        'var(--lab-shadow-m, 0 2px 6px var(--lab-label-primary))',
        '0 2vw 5vw var(--lab-label-primary)',
        `${role}, 0 .25rem .5em var(--lab-fill-primary)`,
      ]) {
        expect(scan(file, rule(shadow)), rule(shadow)).toMatchObject([
          { file, line: gap === '\n' ? 2 : 1, token: 'box-shadow' },
        ]);
      }
    }
  });

  it('distinguishes separate declarations from comments, URLs and property names', () => {
    const css = `.x { --box-shadow: 0 3px 4px; background: url(https://a/b.png);
      /* box-shadow: 0 2px 4px; */ box-shadow: none; box-shadow: var(--lab-shadow-m, var(--lab-elevation-resting));
      box-shadow: 0 0 0 2px var(--lab-border-focus);
      box-shadow: 0 0 0 var(--lab-focus-ring-width) var(--lab-border-focus); }`;
    expect(scanSource('p.css', css)).toEqual([]);
    expect(
      scanSource('p.css', '.x{background:url(//a/b.png);box-shadow:none;box-shadow:0 2px 4px}'),
    ).toMatchObject([{ token: 'box-shadow' }]);
  });

  it('checks literal offsets even when Lit supplies the colour', () => {
    const lit = "css`.x{box-shadow:0 0.5rem 1.5rem ${litVar('--lab-fx-shadow-major')}}`";
    expect(scanSource('p.ts', lit)).toMatchObject([{ token: 'box-shadow' }]);
    expect(
      scanSource(
        'p.ts',
        "css`.x{box-shadow:0 0 0 ${litVar('--lab-focus-ring-width')} ${litVar('--lab-border-focus')}}`",
      ),
    ).toEqual([]);
  });
});

describe('component colours', () => {
  it('accepts a tone of a role without permitting a literal hue or paint', () => {
    const rule = (paint: string) => `.button { background-color: ${paint}; }`;
    const tone = 'oklch(from var(--lab-fill-accent) min(l, 0.53) c h)';
    expect(scanSource('p.css', rule(tone))).toEqual([]);
    expect(
      scanSource('p.css', rule(tone.replace('var(--lab-fill-accent)', '#123456'))),
    ).not.toEqual([]);
    expect(scanSource('p.css', rule(tone.replace('c h)', 'c 35)')))).not.toEqual([]);
  });

  it('detects an escaped paint after a CRLF comment without a CSS exception', () => {
    const source = `// example #abc\r\nconst style = '.x { color: \\x23ff00ff; }';`;
    expect(scanSource('p.ts', source)).toMatchObject([{ line: 2, token: '#ff00ff' }]);
  });

  it('detects a free-standing hex literal', () => {
    expect(scanSource('p.css', '.x{color:#fff}')).toHaveLength(1);
  });

  it('allows only the contour mask and SourceAlpha values, while retaining paint detection', () => {
    const path = 'packages/materials/src/engine/contour-surface.ts';
    const alphaSources =
      "rimPath.setAttribute('stroke', 'white');\ndrawing.setAttribute('fill', 'black');";
    expect(scanSource(path, alphaSources)).toEqual([]);
    expect(scanSource('component.ts', alphaSources)).toHaveLength(2);
    expect(scanSource(path, `${alphaSources}\nface.style.background = 'red';`)).toMatchObject([
      { token: 'red' },
    ]);
    expect(scanSource(path, "rimPath.setAttribute('stroke', 'red');")).toHaveLength(1);
    expect(scanSource(path, "drawing.setAttribute('fill', 'white');")).toHaveLength(1);
  });

  it('detects rgb() / rgba() literals', () => {
    expect(scanSource('p.css', 'background: rgb(0 0 0);')).toHaveLength(1);
    expect(scanSource('p.css', 'background: rgba(0, 0, 0, 0.5);')).toHaveLength(1);
  });

  it('separates Switch mask coverage from visible paints', () => {
    const path = 'packages/core/src/components/switch/styles.ts';
    const mask = 'const svg = `<svg><rect fill="white"/><path fill="black"/></svg>`;';
    expect(scanSource(path, mask)).toEqual([]);
    expect(scanSource('component.ts', mask)).toHaveLength(2);
    expect(scanSource(path, mask.replace('black', 'red'))).toMatchObject([{ token: 'red' }]);
    expect(scanSource(path, `${mask}\nconst css = '.x { color: white }';`)).toMatchObject([
      { token: 'white' },
    ]);
  });

  it('permits achromatic coverage only in complete mask declarations', () => {
    for (const property of ['mask', 'mask-image', '-webkit-mask', '-webkit-mask-image']) {
      const rule = `.x { ${property}: linear-gradient(black, #000000, white, #FFF, transparent); }`;
      expect(scanSource('p.css', rule)).toEqual([]);
      expect(scanSource('p.ts', `const css = \`${rule}\`;`)).toEqual([]);
      expect(scanSource('p.ts', `const css = \`${rule}\${unknown}\`;`)).toHaveLength(4);
      expect(scanSource('p.css', `${rule} .y { background: white; color: #000; }`)).toHaveLength(2);
      expect(scanSource('p.css', `.x { ${property}: linear-gradient(red, #123); }`)).toHaveLength(
        2,
      );
      expect(
        scanSource('p.css', `.x { ${property}: linear-gradient(rgb(0 0 0), transparent); }`),
      ).toHaveLength(1);
    }
    expect(scanSource('p.css', '.x { --mask: linear-gradient(black, white); }')).toHaveLength(2);
    expect(
      scanSource('p.css', '.x { background-image: linear-gradient(black, white); }'),
    ).toHaveLength(2);
  });

  it('distinguishes numeric colour serialization and property access from hardcoded paints', () => {
    expect(scanSource('p.ts', 'const fill = `rgb(${c.r} ${c.g} ${c.b} / ${c.a})`;')).toEqual([]);
    expect(
      scanSource('p.ts', 'const fill = `rgb(${n(c.r)} ${n(c.g)} ${n(c.b)} / ${n(c.a)})`;'),
    ).toEqual([]);
    for (const literal of ['0', '-1', '(0)', '0x00', '1 - 1']) {
      expect(
        scanSource(
          'p.ts',
          `const fill = \`rgb(\$\{${literal}\} \$\{${literal}\} \$\{${literal}\})\`;`,
        ),
      ).toHaveLength(1);
      expect(
        scanSource(
          'p.ts',
          `const fill = \`rgb(\$\{c.r\} \$\{c.g\} \$\{c.b\} / \$\{${literal}\})\`;`,
        ),
      ).toHaveLength(1);
    }
    expect(scanSource('p.ts', 'const fill = `rgb(${c.r} ${c.g} ${c.b} / ${.5})`;')).toHaveLength(1);
    expect(scanSource('p.ts', 'const fill = `rgb(${c.r} ${c.g} 0 / ${c.a})`;')).toHaveLength(1);
    expect(scanSource('p.ts', 'const fill = `rgb(${c.r} ${c.g} ${c.b} / .5)`;')).toHaveLength(1);
    expect(scanSource('p.ts', 'const fill = `rgb(${0} ${0} ${0})`;')).toHaveLength(1);
    expect(scanSource('p.ts', 'const fill = `rgb(${c.r} ${c.g} ${c.b} / ${.5})`;')).toHaveLength(1);
    expect(scanSource('p.ts', 'const fill = `rgb(${0xff} ${c.g} ${c.b})`;')).toHaveLength(1);
    expect(scanSource('p.ts', 'const fill = { r: black.r / alpha, g: white[key] };')).toEqual([]);
  });

  it('detects hsl() / oklch() / color-mix() / light-dark() literals', () => {
    expect(scanSource('p.css', 'border-color: hsl(0 0% 0%);')).toHaveLength(1);
    expect(scanSource('p.css', 'color: oklch(0.5 0.1 200);')).toHaveLength(1);
    expect(scanSource('p.css', 'color: color-mix(in srgb, #fff, #000);').length).toBeGreaterThan(0);
    expect(scanSource('p.css', 'color: light-dark(#fff, #000);').length).toBeGreaterThan(0);
  });

  it('recognizes computed channels in the RGB, HSL and LCH serializers', () => {
    for (const source of [
      "const value = `rgb(${channels.map(rounded).join(' ')} / ${alpha})`;",
      'const value = `hsl(${h} ${s}% ${l}% / ${alpha})`;',
      "const value = `lch(${state.lch.map(rounded).join(' ')})`;",
    ])
      expect(scanSource('serializer.ts', source)).toEqual([]);
    for (const source of [
      'const value = `hsl(${h} ${s}% 50% / ${alpha})`;',
      'const value = `lch(${l} ${0} ${h})`;',
      "const value = `rgb(${[0, 0, 0].join(' ')})`;",
    ])
      expect(scanSource('serializer.ts', source)).toHaveLength(1);
  });

  it('uses code structure to separate channel names and JSX tags from paint values', () => {
    expect(
      scanSource(
        'channels.tsx',
        `
      const labels = chooseLocale() ? { red: 'Red', green: 'Green', blue: 'Blue' } : {};
      const channels = hasRgb() ? ['red', 'green', 'blue'] : [];
      const shapes = rows.map(row => <Mark value={color(row)} />);
      const selected = <path fill={channel === 'red' ? foreground : background} />;
    `,
      ),
    ).toEqual([]);
    expect(
      scanSource(
        'paint.tsx',
        `const nodes = rows.map(() => <path fill="red" style={{ color: 'blue' }} />);`,
      ),
    ).toHaveLength(2);
    for (const source of [
      '<path fill={"red"} />',
      '<path fill={active ? "red" : "blue"} />',
      '<div style={{color: active ? "red" : "blue"}} />',
      'const style = { color: ("red" as const) };',
    ])
      expect(scanSource('paint.tsx', source).length).toBeGreaterThan(0);
  });

  it('distinguishes color() from helper functions', () => {
    expect(scanSource('p.css', 'color: color(display-p3 1 0 0);')).toHaveLength(1);
    expect(scanSource('p.tsx', "const tone = makeColor('x');")).toEqual([]);
    expect(scanSource('p.tsx', 'const c = getTextColor();')).toEqual([]);
    expect(scanSource('p.tsx', 'useColor();')).toEqual([]);
  });

  it('detects a named colour and a system colour (whole-word)', () => {
    expect(scanSource('p.css', 'color: rebeccapurple;')).toHaveLength(1);
    expect(scanSource('p.css', 'background: Canvas;')).toHaveLength(1);
  });

  it('permits system colours only in active forced-colors, including nested rules', () => {
    expect(
      scanSource(
        'p.css',
        '@media (forced-colors: active) { .x { content: "{"; color: CanvasText; } } .y { color: CanvasText; }',
      ),
    ).toHaveLength(1);
    const source =
      '@media (forced-colors: active) { @supports (display: grid) { .x { outline: 1px solid CanvasText; } } .y { color: red; } }\n.z { color: CanvasText; }';
    expect(scanSource('p.css', source).map((hit) => hit.token)).toEqual(['red', 'CanvasText']);
    expect(
      scanSource('p.css', '@media (forced-colors: none) { .x { color: CanvasText; } }'),
    ).toHaveLength(1);
    expect(
      scanSource(
        'p.css',
        '@media (forced-colors: active), (min-width: 1px) { .x { color: CanvasText; } }',
      ),
    ).toHaveLength(1);
    expect(
      scanSource(
        'p.ts',
        'const css = `@media (forced-colors: active) { .x { color: CanvasText; } }`;',
      ),
    ).toEqual([]);
    expect(
      scanSource(
        'p.ts',
        'const css = `@media (forced-colors: active) { ${unknown} .x { color: CanvasText; } }`;',
      ),
    ).toHaveLength(1);
  });

  it('detects case-insensitively (#FFF / RGB( / BLACK)', () => {
    expect(scanSource('p.css', 'color: #FFF;')).toHaveLength(1);
    expect(scanSource('p.css', 'background: RGB(0 0 0);')).toHaveLength(1);
    expect(scanSource('p.css', 'color: BLACK;')).toHaveLength(1);
  });

  it('reports the colours inside shorthands, functions and inline styles', () => {
    for (const [file, source, expected] of [
      ['p.css', '.x{border:1px solid red;}', ['red']],
      ['p.css', '.x{box-shadow:0 0 4px black;}', ['box-shadow', 'black']],
      ['p.css', '.x{background:linear-gradient(to bottom, white, black)}', ['white', 'black']],
      ['p.tsx', "const s = { color: 'red' }", ['red']],
      ['p.tsx', 'const s = { borderColor: "blue" }', ['blue']],
      ['p.tsx', '<path fill="red" />', ['red']],
      ['p.tsx', '<rect stroke="Canvas" />', ['Canvas']],
      ['p.css', '.x{background:color-mix(in srgb, red 50%, blue)}', ['red', 'blue']],
      ['p.css', '.x{color:light-dark(red, blue)}', ['red', 'blue']],
      ['p.css', '.x{background:url("a.png") red}', ['red']],
      ['p.css', '.x{border-image:url(x.png) 30 round red}', ['red']],
      ['p.css', '.x{background:calc(100%) red}', ['red']],
      ['p.css', '.x{color:var(--primary, red)}', ['red']],
    ] as const) {
      expect(
        scanSource(file, source).map((hit) => hit.token),
        source,
      ).toEqual(expected);
    }
  });

  it('distinguishes a function token from a named colour with the same spelling', () => {
    expect(scanSource('p.css', '.x { width: calc(8px * tan(45deg)); }')).toEqual([]);
    expect(scanSource('p.css', '.x { color: tan; }')).toHaveLength(1);
    expect(scanSource('p.css', '.x { background: paint(tan); }')).toHaveLength(1);
  });

  it('ignores selectors, names and data that happen to spell colours', () => {
    for (const css of [
      '.x{white-space:nowrap;}',
      '.x{animation:salmonate 1s;}',
      '.lavender-bg {}',
      '.x{--my-tan-token:1;}',
      '[data-color="blue"] {}',
      '.red {padding:0;}',
    ])
      expect(scanSource('p.css', css), css).toEqual([]);
    for (const code of [
      'function Fieldset() {}',
      'const redButton=1;',
      'function makeBlue() {}',
      'const gold = 5;',
      'const p = {gold:1, silver:2};',
      "type Tone='red'|'blue'|'green';",
      "const tone = 'red';",
      "import x from './red/thing.js';",
      '<Mark />',
      'const Field = () => null;',
      '<Field label="Name" />',
      'const Canvas = () => null;',
      "import { Field } from './field.js';",
      'enum Status { Active, Mark }',
      'export { SelectedItem };',
      'const ButtonFace = 1;',
      'function Highlight() {}',
    ])
      expect(scanSource('p.tsx', code), code).toEqual([]);
  });

  it('ignores the valueless keywords transparent / currentColor in any position', () => {
    expect(scanSource('p.css', '.x{border:1px solid transparent;}')).toEqual([]);
    expect(scanSource('p.tsx', '<path fill="currentColor" />')).toEqual([]);
    expect(
      scanSource('p.css', '.x{background:color-mix(in srgb, transparent, var(--lab-x))}'),
    ).toEqual([]);
  });

  it('ignores the canonical color-mix @supports probe (a prelude never paints)', () => {
    expect(
      scanSource(
        'p.css',
        '@supports (color: color-mix(in oklab, red, blue)) { .x { color: var(--lab-label-primary); } }',
      ),
    ).toEqual([]);
    expect(
      scanSource(
        'p.css',
        '@supports not (color: color-mix(in oklab, red, blue)) { .x { filter: brightness(0.92); } }',
      ),
    ).toEqual([]);
    // Same probe inside a Lit template literal (the core twin).
    expect(
      scanSource(
        'p.ts',
        'css`@supports not (color: color-mix(in oklab, red, blue)) { button:hover { filter: brightness(0.7787); } }`',
      ),
    ).toEqual([]);
  });

  it('detects a colour inside the @supports BLOCK (only the prelude is licensed)', () => {
    expect(scanSource('p.css', '@supports (display: grid) { .x { color: red; } }')).toHaveLength(1);
  });

  it('allows token-based state overlays in CSS and Lit', () => {
    // CSS, single line.
    expect(
      scanSource(
        'p.css',
        '.x{background-color: color-mix(in oklab, var(--lab-fill-accent), black var(--lab-state-hover, 8%));}',
      ),
    ).toEqual([]);
    // CSS, biome multi-line layout.
    expect(
      scanSource(
        'p.css',
        '.x{background-color: color-mix(\n    in oklab,\n    var(--lab-fill-accent),\n    black var(--lab-state-pressed, 14%)\n  );}',
      ),
    ).toEqual([]);
    // Lit template literal (${litVar(…)} refs — the core twin).
    expect(
      scanSource(
        'p.ts',
        "background-color: color-mix(in oklab, ${litVar('--lab-fill-accent')}, black ${litVar('--lab-state-hover', '8%')});",
      ),
    ).toEqual([]);
  });

  it('rejects hardcoded overlay colours and fractions', () => {
    // Literal fraction instead of a governed --lab-state-* token.
    expect(
      scanSource('p.css', '.x{background: color-mix(in oklab, var(--lab-fill-accent), black 30%);}')
        .length,
    ).toBeGreaterThan(0);
    // Non-achromatic tint in the same shape.
    expect(
      scanSource(
        'p.css',
        '.x{background: color-mix(in oklab, var(--lab-fill-accent), white var(--lab-state-hover, 8%));}',
      ).length,
    ).toBeGreaterThan(0);
    // Non-role base.
    expect(
      scanSource(
        'p.css',
        '.x{background: color-mix(in oklab, red, black var(--lab-state-hover, 8%));}',
      ).length,
    ).toBeGreaterThan(0);
    // Free-standing black remains a plain leak.
    expect(scanSource('p.css', '.x{background: black;}')).toHaveLength(1);
  });

  it('ignores colour literals in allowlisted files (contract / figma-reference / shadow)', () => {
    expect(scanSource('packages/colors/contract.css', '--lab-bg-primary: #ffffff;')).toEqual([]);
    expect(scanSource('packages/colors/figma-reference.css', 'color: rgba(0,0,0,0.04);')).toEqual(
      [],
    );
    expect(
      scanSource('packages/shadow/src/generated/shadow.css', '--lab-shadow-color: #101012;'),
    ).toEqual([]);
  });

  it('ignores a bare --lab-* token name (no colour literal in a custom-property name)', () => {
    expect(scanSource('p.css', 'color: var(--lab-label-primary);')).toEqual([]);
    expect(scanSource('p.ts', "color: ${cssVar('--lab-fill-brand-primary')};")).toEqual([]);
  });

  it('ignores dimension values (0.5rem / 2px) and blend-mode keyword (screen)', () => {
    expect(scanSource('p.css', 'padding: 0.5rem;')).toEqual([]);
    expect(scanSource('p.css', 'border-width: 2px;')).toEqual([]);
    expect(scanSource('p.css', 'mix-blend-mode: screen;')).toEqual([]);
  });

  it('detects a hardcoded colour on the same CSS line as a url(http://…) — CSS has no // comments', () => {
    // A `//` inside a url() must not blank the rest of the line; the trailing #ff0000 must be caught.
    expect(
      scanSource('p.css', '.x{ background:url(http://a/b.png) no-repeat; color:#ff0000 }'),
    ).toHaveLength(1);
  });

  it('detects a hardcoded colour on the same CSS line as a protocol-relative url(//…)', () => {
    expect(scanSource('p.css', '.x{ background:url(//cdn/x.png); color:#ff0000 }')).toHaveLength(1);
  });
});
