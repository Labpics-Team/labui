import { globSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import ts from 'typescript';
import { type CssDeclaration, analyzeCssSource } from './css-source.js';
import { repoRoot } from './no-literal-colour-fallback.js';
import {
  canonicalTokens,
  componentFiles,
  fallbackSurfaceFiles,
  normalizeLit,
  stripComments,
} from './no-magic-dimension.js';

export interface ZIndexViolation {
  readonly file: string;
  readonly line: number;
  readonly rule: 'magic-zindex' | 'wrong-family' | 'unknown-z-level';
  readonly token: string;
  readonly detail: string;
}

export function canonicalZLevels(
  canon: Map<string, string> = canonicalTokens(),
): Map<string, number> {
  const out = new Map<string, number>();
  for (const [name, value] of canon) {
    if (!name.startsWith('--lab-z-')) continue;
    const n = Number.parseInt(value, 10);
    if (Number.isFinite(n)) out.set(name, n);
  }
  return out;
}

const LAB_REF = /--lab-[a-z0-9-]+/g;
// Do not mistake the positioning handle --z-index for a declaration.
const ZINDEX_DECL = /(?<![-\w])z-index\s*:\s*([^;}]+?)\s*(?=[;}])/gi;
const ZINDEX_CAMEL = /(?<![.\w])zIndex\s*:\s*([^,;}\n]+?)\s*(?=[,;}\n])/g;
/** Ключевые слова z-index — не число и не слой, легальны как есть. */
const Z_KEYWORDS = /\b(?:auto|inherit|initial|unset|revert(?:-layer)?)\b/gi;

/** Снять все группы `var(...)` (вложенные — изнутри наружу), оставив остаток. */
function stripVarGroups(text: string): string {
  const varGroup = /var\(\s*--[a-z0-9-_]+\s*(?:,[^()]*)?\)/gi;
  let current = text;
  for (let pass = 0; pass < 8; pass++) {
    const next = current.replace(varGroup, ' ');
    if (next === current) break;
    current = next;
  }
  return current;
}

function analyzeZValue(
  value: string,
  relPath: string,
  line: number,
  zLevels: Map<string, number>,
  out: ZIndexViolation[],
  layers: Set<string>,
): void {
  const token = `z-index: ${value}`;

  for (const ref of value.matchAll(LAB_REF)) {
    const name = ref[0];
    if (!name.startsWith('--lab-z-')) {
      out.push({
        file: relPath,
        line,
        rule: 'wrong-family',
        token,
        detail: `${name} — ожидается слой --lab-z-*`,
      });
    } else if (!zLevels.has(name)) {
      out.push({
        file: relPath,
        line,
        rule: 'unknown-z-level',
        token,
        detail: `${name} — неизвестный слой в tokens.css`,
      });
    } else layers.add(name);
  }

  // A numeric fallback belongs to the token; extra arithmetic does not.
  const residue = stripVarGroups(value).replace(Z_KEYWORDS, ' ');
  const bare = /(?<![\w.#-])-?\d+(?:\.\d+)?\b/.exec(residue);
  if (bare) {
    out.push({
      file: relPath,
      line,
      rule: 'magic-zindex',
      token,
      detail: `голое число z-index "${bare[0].trim()}" — потребляй именованный слой --lab-z-*`,
    });
  }
}

export function scanZIndexSource(
  relPath: string,
  source: string,
  zLevels: Map<string, number> = canonicalZLevels(),
): ZIndexViolation[] {
  return inspectLayers(relPath, source, zLevels).violations;
}

function inspectLayers(relPath: string, source: string, zLevels: Map<string, number>) {
  const violations: ZIndexViolation[] = [];
  const layers = new Set<string>();
  const isTs = /\.tsx?$/.test(relPath);
  // A cooked JS string can spell the property with escape sequences.
  if (!/z-?index/i.test(source) && !(isTs && source.includes('\\'))) return { violations, layers };
  const clean = stripComments(source, isTs);
  const analyzed = analyzeCssSource(clean, isTs);
  const text = isTs ? normalizeLit(analyzed.text, true) : analyzed.text;
  const lineAt = (index: number): number =>
    clean.slice(0, analyzed.sourceIndex(index)).split('\n').length;

  const declarations = analyzed.declarations;
  const isolations = declarations.filter((declaration) =>
    ['isolation', 'all'].includes(declaration.property),
  );
  const isolates = (declaration: CssDeclaration): boolean =>
    declaration.property === 'isolation' && declaration.value.toLowerCase() === 'isolate';
  const sameSelector = (a: readonly string[], b: readonly string[]): boolean =>
    a.length === b.length && a.every((atom, i) => atom === b[i]);
  const priority = (a: CssDeclaration, b: CssDeclaration): number =>
    Number(a.important) - Number(b.important) || a.start - b.start;
  const isLocal = (index: number): boolean => {
    const target = declarations.find(
      (declaration) =>
        declaration.property === 'z-index' && index >= declaration.start && index < declaration.end,
    );
    if (!target?.complete || target.selectors.length === 0) return false;
    const guaranteed = (declaration: CssDeclaration): boolean =>
      declaration.conditions.every((condition) =>
        target.conditions.some((active) => active.key === condition.key),
      );
    return target.selectors.every((selector) =>
      isolations.some(
        (isolation) =>
          isolation.document === target.document &&
          isolation.selectors.some((root) => {
            if (
              !root.every((atom, i) => atom === selector[i]) ||
              ![' ', '>'].includes(selector[root.length] ?? '')
            )
              return false;
            const matching = isolations.filter(
              (declaration) =>
                declaration.document === target.document &&
                declaration.selectors.some((other) => sameSelector(root, other)),
            );
            // Same-selector cascade: !important wins before source order. A reset in
            // a condition not guaranteed here can still invalidate the proof.
            const winner = matching.filter(guaranteed).sort(priority).at(-1);
            if (!winner || !isolates(winner)) return false;
            return !isolations.some((declaration) => {
              if (isolates(declaration)) return false;
              // Literals may be composed in any order. A potential reset anywhere
              // in the same source invalidates a proof from another literal.
              if (declaration.document !== target.document) return true;
              const same = declaration.selectors.every((other) => sameSelector(root, other));
              const layered = [...declaration.conditions, ...winner.conditions].some((condition) =>
                condition.key.startsWith('@layer '),
              );
              if (!same || layered) {
                // Without a DOM/specificity/layer model another selector may match
                // the same ancestor. Refuse the exception instead of guessing.
                return Number(declaration.important) >= Number(winner.important) || layered;
              }
              return !guaranteed(declaration) && priority(declaration, winner) > 0;
            });
          }),
      ),
    );
  };

  for (const pattern of isTs ? [ZINDEX_DECL, ZINDEX_CAMEL] : [ZINDEX_DECL]) {
    for (const match of text.matchAll(pattern)) {
      const value = (match[1] as string).trim();
      // Only a plain integer on a proven CSS descendant is local.
      if (
        pattern === ZINDEX_DECL &&
        /^-?\d+(?:\s*!important)?$/i.test(value) &&
        isLocal(match.index)
      )
        continue;
      analyzeZValue(value, relPath, lineAt(match.index), zLevels, violations, layers);
    }
  }
  return { violations, layers };
}

/** Artifact filename → authored source, read from the same producer that ships CSS. */
export function cssArtifactSources(source: string): Map<string, string> {
  const file = ts.createSourceFile('copy-artifacts.ts', source, ts.ScriptTarget.Latest, true);
  const bindings = new Map<string, string>();
  const artifacts = new Map<string, string>();
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier))
      continue;
    const names = statement.importClause?.namedBindings;
    if (names && ts.isNamedImports(names))
      for (const name of names.elements)
        bindings.set(name.name.text, statement.moduleSpecifier.text);
  }
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'writeFileSync'
    ) {
      const [target, value] = node.arguments;
      if (target && value && ts.isCallExpression(target) && ts.isIdentifier(value)) {
        const filename = target.arguments.find(
          (part) => ts.isStringLiteral(part) && part.text.endsWith('.css'),
        );
        const imported = bindings.get(value.text);
        if (filename && ts.isStringLiteral(filename) && imported)
          artifacts.set(filename.text, imported);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return artifacts;
}

/** Check declarations and renderer parity against the same normalized source. */
export function scanZIndexSurface(zLevels: Map<string, number>) {
  const violations: ZIndexViolation[] = [];
  const byFile = new Map<string, Set<string>>();
  const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8');
  function layersFor(rel: string): Set<string> {
    const cached = byFile.get(rel);
    if (cached) return cached;
    const result = inspectLayers(rel, read(rel), zLevels);
    violations.push(...result.violations);
    byFile.set(rel, result.layers);
    return result.layers;
  }

  // Materials owns a separate, isolated stack. Check all other files, even
  // those not reachable from an exported component yet.
  const files = fallbackSurfaceFiles().filter((rel) => !rel.startsWith('packages/materials/'));
  for (const rel of files) layersFor(rel);

  const core = new Map<string, Set<string>>();
  const react = new Map<string, Set<string>>();
  const producer = 'packages/core/scripts/copy-artifacts.ts';
  const shared = cssArtifactSources(read(producer));
  for (const entry of files) {
    const name = /^packages\/core\/src\/components\/([^/]+)\/lab-\1\.ts$/.exec(entry)?.[1];
    if (!name) continue;
    const litLayers = new Set<string>();
    const reactLayers = new Set<string>();
    for (const rel of componentFiles(name)) {
      const bucket = rel.startsWith('packages/core/') ? litLayers : reactLayers;
      for (const layer of layersFor(rel)) bucket.add(layer);
      if (bucket === litLayers || rel.endsWith('.css')) continue;
      for (const { fileName } of ts.preProcessFile(read(rel)).importedFiles) {
        const artifact = /^@labpics\/ui-core\/(.+\.css)$/.exec(fileName)?.[1];
        if (!artifact) continue;
        const source = shared.get(artifact);
        if (!source) throw new Error(`${rel}: no CSS producer for ${fileName}`);
        const path = relative(
          repoRoot,
          resolve(repoRoot, dirname(producer), source.replace(/\.js$/, '.ts')),
        ).replaceAll('\\', '/');
        for (const layer of layersFor(path)) reactLayers.add(layer);
      }
    }
    if (litLayers.size) core.set(name, litLayers);
    if (reactLayers.size) react.set(name, reactLayers);
  }
  return { violations, core, react };
}

export function materialsZIndexLiterals(): number[] {
  const out: number[] = [];
  for (const abs of globSync(resolve(repoRoot, 'packages/materials/src/**/*.css'))) {
    const css = stripComments(readFileSync(abs, 'utf8'), false);
    for (const m of css.matchAll(ZINDEX_DECL)) {
      const bare = /^-?\d+$/.exec((m[1] as string).trim());
      if (bare) out.push(Number.parseInt(bare[0], 10));
    }
  }
  return out.sort((a, b) => a - b);
}
