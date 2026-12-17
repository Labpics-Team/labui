import { globSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { expect, it } from 'vitest';
import core from '../../core/package.json' with { type: 'json' };
import react from '../../react/package.json' with { type: 'json' };
import shadow from '../../shadow/package.json' with { type: 'json' };
import {
  availableRoles,
  consumedNamesInSource,
  paletteRoles,
  repoRoot,
} from './consumed-contract.js';

const missing = new Map<string, string>();
const accents = new Map<string, Set<string>>();
for (const path of globSync(['packages/**/*.{ts,tsx,css}', 'apps/**/*.{ts,tsx,css}'], {
  cwd: repoRoot,
  exclude: ['**/node_modules/**', '**/dist/**', '**/src/generated/**', '**/*.test.ts'],
})) {
  const file = path.replaceAll('\\', '/');
  if (basename(file).startsWith('_')) continue;
  const source = readFileSync(resolve(repoRoot, file), 'utf8');
  const used = new Set<string>();
  for (const { name, line } of consumedNamesInSource(file, source)) {
    if (!availableRoles.has(name) && !missing.has(name)) missing.set(name, `${file}:${line}`);
    if (name.includes('accent') && paletteRoles.has(name)) used.add(name);
  }
  accents.set(file, used);
}

it('every static theme reference has a provider', () => {
  expect([...missing]).toEqual([]);
});

it('each Lit component and its React counterpart read the same accent roles', () => {
  for (const [file, lit] of accents) {
    const name = /^packages\/core\/src\/components\/([^/]+)\/lab-\1\.ts$/.exec(file)?.[1];
    if (!name) continue;
    const react = new Set([
      ...(accents.get(`packages/react/src/${name}.css`) ?? []),
      ...(accents.get(`packages/react/src/${name}.tsx`) ?? []),
    ]);
    expect(react, name).toEqual(lit);
  }
  const button = accents.get('packages/core/src/components/button/lab-button.ts');
  expect([...(button ?? [])]).toEqual(
    expect.arrayContaining([
      '--lab-border-accent',
      '--lab-fill-accent',
      '--lab-fill-accent-tinted',
      '--lab-label-accent',
      '--lab-label-on-accent',
    ]),
  );
});

it('CSS, Lit and React distinguish an actual role from a misspelling in the same family', () => {
  for (const name of [
    '--lab-label-primary',
    '--lab-elevation-modal',
    '--lab-shadow-xl',
    '--lab-radius-s',
    '--lab-motion-exit-duration',
    '--lab-sheet-ghost-overlap',
  ]) {
    const typo = `${name}x`;
    for (const [file, text] of [
      ['p.css', `/* var(${typo}) */\n.x{ color:var(${name}); background:var(${typo}) }`],
      ['p.ts', `// litVar('${typo}')\nlitVar('${name}', '${typo}');`],
      ['p.tsx', `// cssVar('${typo}')\ncssVar('${name}'); cssVar('${typo}');`],
    ] as const) {
      const refs = consumedNamesInSource(file, text);
      expect(refs.filter((site) => availableRoles.has(site.name))).toEqual([{ name, line: 2 }]);
      expect(refs.filter((site) => !availableRoles.has(site.name))).toEqual([
        { name: typo, line: 2 },
      ]);
    }
  }
});

it('each renderer declares the shadow dependency and core exports its stylesheet', () => {
  for (const pkg of [core, react])
    expect(pkg.dependencies, pkg.name).toHaveProperty([shadow.name], expect.any(String));
  expect(core.exports).toHaveProperty(['./shadow.css'], expect.any(String));
});
