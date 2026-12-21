import { resolve } from 'node:path';
import { lexer } from 'css-tree';
import palette from '../roles.json' with { type: 'json' };

export const repoRoot = resolve(import.meta.dirname, '..', '..', '..');

// Also guard private effects and primitive colours that aren't palette roles.
const families = new Set(['surface', 'overlay', 'accent', 'neutral']);
for (const name of Object.values(palette.groups).flat()) {
  const family = /^--lab-([a-z0-9]+)-/.exec(name)?.[1];
  if (family) families.add(family);
}
const COLOUR_TOKEN = `--lab-(?:${[...families].join('|')})-[a-z0-9-]+`;

function keywords(type: string) {
  const syntax = lexer.getType(type)?.syntax;
  if (syntax?.type !== 'Group') throw new Error(`Missing CSS grammar for ${type}`);
  return syntax.terms.map((term) => {
    if (term.type !== 'Keyword') throw new Error(`Unexpected ${type} term: ${term.type}`);
    return term.name;
  });
}

export const NAMED_COLOURS = keywords('named-color');
export const SYSTEM_COLOURS = keywords('system-color');

// Match only the start of the fallback, not parts of a token or a blend mode.
const COLOUR_LITERAL = `(?:rgba?\\(|hsla?\\(|hwb\\(|(?:ok)?lab\\(|(?:ok)?lch\\(|color-mix\\(|light-dark\\(|device-cmyk\\(|(?<!repeating-)(?:linear|radial|conic)-gradient\\(|color\\(|#[0-9a-f]{3,8}\\b|\\b(?:transparent|currentcolor|${NAMED_COLOURS.join('|')})\\b|\\b(?:${SYSTEM_COLOURS.join('|')})\\b)`;

/** CSS form: `var(--lab-<colour-role>, <colour-literal>)`. */
const CSS_RE = new RegExp(`var\\(\\s*(${COLOUR_TOKEN})\\s*,\\s*${COLOUR_LITERAL}`, 'gi');

const TS_RE = new RegExp(
  `(?:lit|css)Var\\(\\s*['"\`](${COLOUR_TOKEN})['"\`]\\s*,\\s*['"\`]\\s*${COLOUR_LITERAL}`,
  'gi',
);

export interface Violation {
  readonly file: string;
  readonly line: number;
  readonly token: string;
  readonly snippet: string;
}

/** Scan one file's text for both authored forms; return every violation found. */
export function scanSource(relPath: string, source: string): Violation[] {
  const out: Violation[] = [];
  const lineAt = (index: number): number => source.slice(0, index).split('\n').length;
  for (const re of [CSS_RE, TS_RE]) {
    re.lastIndex = 0;
    for (let m = re.exec(source); m !== null; m = re.exec(source)) {
      out.push({
        file: relPath,
        line: lineAt(m.index),
        token: m[1] ?? '',
        snippet: m[0].trim(),
      });
    }
  }
  return out;
}
