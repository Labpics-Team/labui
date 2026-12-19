import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'postcss';
import palette from '../roles.json' with { type: 'json' };
import { stripComments } from './css-source.js';

export const repoRoot = resolve(import.meta.dirname, '../../..');
export const paletteRoles = new Set(Object.values(palette.groups).flat());

function declarations(file: string) {
  const names = new Set<string>();
  parse(readFileSync(resolve(repoRoot, file), 'utf8')).walkDecls(/^--lab-/, ({ prop }) => {
    names.add(prop);
  });
  return names;
}

// Optional inputs are set on the surface. Other effects are declared by their producers.
export const localInputs = new Set([
  '--lab-surface-shadow-tint',
  '--lab-veil-strength',
  '--lab-veil-feather',
  '--lab-veil-axis-length',
  '--lab-contour-clip',
  '--lab-contour-inset',
  '--lab-material-shadow',
  '--lab-surface-stroke-width',
  '--lab-surface-stroke-color',
  ...declarations('packages/shadow/src/generated/shadow.css'),
  ...declarations('packages/tokens/src/generated/motion.css'),
]);

const colourFamilies = new Set([...paletteRoles].map((name) => name.split('-')[3]));
const materials = readFileSync(
  resolve(repoRoot, 'packages/materials/scripts/profile-css.ts'),
  'utf8',
);
for (const [, name] of stripComments(materials, true).matchAll(/(--lab-[a-z0-9-]+)\s*:/g)) {
  if (name && !colourFamilies.has(name.split('-')[3])) localInputs.add(name);
}

export const availableRoles = new Set([
  ...paletteRoles,
  ...localInputs,
  ...declarations('packages/tokens/src/generated/tokens.css'),
]);

// Read static CSS references and their Lit/React forms, not prose or dynamic prefixes.
export function consumedNamesInSource(file: string, source: string) {
  if (!/--lab-/i.test(source)) return [];
  const text = stripComments(source, !file.endsWith('.css'));
  const hits: { name: string; line: number }[] = [];
  const references =
    /\bvar\(\s*(--lab-[\w-]+)(?=\s*[,)])|\b(?:lit|css)Var\(\s*['"`](--lab-[\w-]+)['"`](?:\s*,\s*['"`](--lab-[\w-]+)['"`])?/gi;
  let offset = 0;
  let line = 1;
  for (const match of text.matchAll(references)) {
    for (const name of match.slice(1)) {
      if (!name) continue;
      const at = text.indexOf(name, Math.max(match.index, offset));
      line += text.slice(offset, at).split('\n').length - 1;
      hits.push({ name, line });
      offset = at + name.length;
    }
  }
  return hits;
}
