import { readFileSync } from 'node:fs';
import { lexer } from 'css-tree';
import { parse } from 'postcss';
import { expect, it } from 'vitest';
import palette from '../roles.json' with { type: 'json' };

const roles = Object.values(palette.groups).flat().sort();
const css = parse(readFileSync(new URL('../contract.css', import.meta.url), 'utf8'));

it('each public colour has a single name', () => {
  expect(palette.aliases).toEqual([]);
  expect(roles).toEqual([...new Set(roles)]);
});

// The generator emits either a colour, a scalar alpha or a reference in the same scope.
function resolves(name: string, fields: Map<string, string>) {
  const seen = new Set<string>();
  let value = fields.get(name);
  while (value) {
    const alias = /^var\(\s*(--lab-[\w-]+)\s*\)$/.exec(value)?.[1];
    if (!alias)
      return name.endsWith('-alpha')
        ? /^(?:0|1|0?\.\d+)$/.test(value)
        : !!lexer.matchType('color', value).matched;
    if (seen.has(alias)) return false;
    seen.add(alias);
    value = fields.get(alias);
  }
  return false;
}

function readPalette(selector: string, automatic = false) {
  const fields = new Map<string, string>();
  css.walkRules((rule) => {
    const media = rule.parent;
    if (automatic) {
      if (
        media?.type !== 'atrule' ||
        media.name !== 'media' ||
        !/^\(\s*prefers-color-scheme\s*:\s*dark\s*\)$/.test(media.params)
      )
        return;
    } else if (media?.type !== 'root') return;
    if (!rule.selectors.some((value) => value.replace(/["']/g, '') === selector)) return;
    for (const node of rule.nodes) {
      if (node.type !== 'decl' || !node.prop.startsWith('--lab-')) continue;
      if (fields.has(node.prop)) throw node.error(`Duplicate ${node.prop}`);
      fields.set(node.prop, node.value.trim());
    }
  });
  expect([...fields.keys()].sort(), selector).toEqual(roles);
  expect(
    roles.filter((name) => !resolves(name, fields)),
    selector,
  ).toEqual([]);
  return fields;
}

it('automatic colours match the explicit theme at both contrast levels', () => {
  for (const contrast of ['', '[data-contrast=more]']) {
    const light = readPalette(`[data-theme=light]${contrast}`);
    const dark = readPalette(`[data-theme=dark]${contrast}`);
    const root = `:root${contrast}`;
    expect(readPalette(root)).toEqual(light);
    expect(readPalette(`${root}:not([data-theme=light]):not([data-theme=dark])`, true)).toEqual(
      dark,
    );
  }
});

it('a token must end in a real colour, not another missing role or a cycle', () => {
  const values = new Map([
    ['--lab-a', 'var(--lab-b)'],
    ['--lab-b', 'rgb(20 30 40)'],
  ]);
  expect(resolves('--lab-a', values)).toBe(true);
  for (const broken of ['var(--lab-missing)', 'var(--lab-a)', 'rgb(undefined)']) {
    values.set('--lab-b', broken);
    expect(resolves('--lab-a', values), broken).toBe(false);
  }
});
