import { lexer, tokenTypes, tokenize } from 'css-tree';
import { list } from 'postcss';
import ts from 'typescript';
import { analyzeCssSource, readsRuntimeData, stripComments } from './css-source.js';
import { NAMED_COLOURS, SYSTEM_COLOURS, type Violation } from './no-literal-colour-fallback.js';

// Contracts define the values; consumers should only reference them.
const contracts = [
  'packages/colors/contract.css',
  'packages/shadow/src/generated/shadow.css',
  'packages/shadow/src/config.ts',
];
const palettes = ['packages/colors/contract.min.css', 'packages/colors/figma-reference.css'];

// @supports is a feature probe. The state overlay darkens a role by a token fraction.
const SUPPORTS_PRELUDE_RE = /@supports[^{]*/g;
const LAB_REF = String.raw`(?:var\(\s*--lab-[a-z0-9-]+\s*\)|\$\{litVar\(\s*'--lab-[a-z0-9-]+'\s*\)\})`;
// A lightness cap leaves the semantic role in charge of all channels.
const ROLE_TONE_RE = new RegExp(
  String.raw`\boklch\(\s*from\s+${LAB_REF}\s+min\(\s*l\s*,\s*(?:0?\.\d+|0|1)\s*\)\s+c\s+h\s*\)`,
  'gi',
);
const STATE_FRACTION_REF = String.raw`(?:var\(\s*--lab-state-(?:hover|pressed)\s*(?:,\s*[\d.]+%\s*)?\)|\$\{litVar\(\s*'--lab-state-(?:hover|pressed)'\s*(?:,\s*'[\d.]+%'\s*)?\)\})`;
const RECIPE_D_RE = new RegExp(
  String.raw`color-mix\(\s*in oklab\s*,\s*${LAB_REF}\s*,\s*black\s+${STATE_FRACTION_REF}\s*\)`,
  'gi',
);
function blankLicensedSpans(text: string, relPath: string): string {
  const blank = (m: string): string => m.replace(/[^\n]/g, ' ');
  let licensed = text
    .replace(SUPPORTS_PRELUDE_RE, blank)
    .replace(ROLE_TONE_RE, blank)
    .replace(RECIPE_D_RE, blank);
  if (relPath === 'packages/materials/src/engine/contour-surface.ts') {
    // Exact coverage sources, not a file-wide exemption: white is the rim's
    // luminance mask and black supplies SourceAlpha to role-coloured shadows.
    licensed = licensed
      .replace(/rimPath\.setAttribute\('stroke', 'white'\);/g, blank)
      .replace(/drawing\.setAttribute\('fill', 'black'\);/g, blank);
  }
  if (relPath === 'packages/core/src/components/switch/styles.ts') {
    // The thumb's data-URL is a luminance mask: these are coverage values,
    // not its visible paint. Role-coloured CSS remains subject to the scan.
    licensed = licensed.replace(/const svg = `<svg\b[\s\S]*?<\/svg>`/g, (svg) =>
      svg.replace(/\bfill="(?:white|black)"/g, blank),
    );
  }
  return licensed;
}

// Functions must not match identifier suffixes such as getTextColor().
const FUNCTIONAL_NAME = '(?:rgba?|hsla?|hwb|(?:ok)?lab|(?:ok)?lch|color)\\(';
const FUNCTIONAL_HEX = `(?:(?<![A-Za-z0-9_$-])${FUNCTIONAL_NAME}|#[0-9a-f]{3,8}\\b)`;
const FUNCTIONAL_HEX_RE = new RegExp(FUNCTIONAL_HEX, 'gi');

const COMBINATOR_RE =
  /(?:color-mix|light-dark)\([^)]*(?:#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|(?:ok)?lch\(|(?:ok)?lab\()/gi;

// Reject named colours in value positions, not identifiers like white-space or Fieldset.
// System keywords keep their canonical case to avoid matching common code names.
const NAMED_BOUNDARY_BEFORE = '(?<![A-Za-z0-9_$-])';
const NAMED_BOUNDARY_AFTER = '(?![A-Za-z0-9_$-])';
const VALUE_NAMED_RE = new RegExp(
  `${NAMED_BOUNDARY_BEFORE}(?:${NAMED_COLOURS.join('|')})${NAMED_BOUNDARY_AFTER}`,
  'gi',
);
const VALUE_SYSTEM_RE = new RegExp(
  `${NAMED_BOUNDARY_BEFORE}(?:${SYSTEM_COLOURS.join('|')})${NAMED_BOUNDARY_AFTER}`,
  'g',
);

// Do not parse unrelated TS. Escapes can spell paint only after TypeScript cooks the string.
const valueGated = [VALUE_NAMED_RE, VALUE_SYSTEM_RE];
const paints = [FUNCTIONAL_HEX_RE, COMBINATOR_RE, ...valueGated];
const shadowCandidate = /box-shadow|\\/i;
const paintCandidate = new RegExp(
  [shadowCandidate, ...paints].map((re) => re.source).join('|'),
  'i',
);

const colourNames = new Set(
  [...NAMED_COLOURS, ...SYSTEM_COLOURS].map((name) => name.toLowerCase()),
);

const COLOUR_ATTR_RE =
  /(?:^|[^A-Za-z0-9_$-])(?:[A-Za-z-]*[Cc]olor|fill|stroke|background|stop-color|flood-color|lighting-color)$/;

function isColourValuePosition(text: string, index: number): boolean {
  let delimiterAt = -1;
  let delimiter = '';
  for (let k = index - 1; k >= 0; k -= 1) {
    const ch = text[k];
    if (ch === ')') {
      // Skip the balanced (…) group: a completed function call is part of the value,
      // not a boundary. Walk back to the matching `(` and continue from before it.
      let depth = 1;
      k -= 1;
      for (; k >= 0 && depth > 0; k -= 1) {
        const inner = text[k];
        if (inner === ')') depth += 1;
        else if (inner === '(') depth -= 1;
      }
      // k now points one char before the matching `(` (or -1 if unbalanced); the
      // outer loop's `k -= 1` would over-step, so compensate to re-examine that char.
      k += 1;
      continue;
    }
    if (ch !== undefined && ':;{}([,='.includes(ch)) {
      delimiterAt = k;
      delimiter = ch;
      break;
    }
  }
  if (delimiterAt === -1) return false;
  if (delimiter === ';' || delimiter === '{' || delimiter === '}' || delimiter === '[') {
    return false;
  }
  if (delimiter === '(') return true;
  if (delimiter === ':') {
    const beforeColon = text.slice(0, delimiterAt);
    // An identifier char immediately before the colon = a property / object key, so the
    // colour after the colon is its value. `::before` / ` : ` (selector) have no such char.
    return /[A-Za-z0-9_$-]$/.test(beforeColon);
  }
  if (delimiter === ',') {
    let depth = 0;
    for (let k = 0; k < index; k += 1) {
      const ch = text[k];
      if (ch === '(') depth += 1;
      else if (ch === ')') depth -= 1;
    }
    return depth > 0;
  }
  // delimiter === '='
  let brackets = 0;
  for (let k = 0; k < index; k += 1) {
    const ch = text[k];
    if (ch === '[') brackets += 1;
    else if (ch === ']') brackets -= 1;
  }
  if (brackets > 0) return false;
  return COLOUR_ATTR_RE.test(text.slice(0, delimiterAt).trimEnd());
}

/** A serializer reads data; wrapping a numeric constant in ${...} is still paint. */
function isComputedColour(source: string): boolean {
  const serialized =
    /^(?:rgba?|hsla?|hwb|(?:ok)?lab|(?:ok)?lch)\(((?:\$\{[^}]+\}|[^(){}])*)\)/i.exec(source);
  if (!serialized) return false;
  const body = serialized[1] as string;
  const channels = [...body.matchAll(/\$\{([^}]+)\}/g)];
  if (channels.length === 0 || body.replace(/\$\{[^}]+\}/g, '').replace(/[\s,%/]/g, ''))
    return false;
  return channels.every((channel) => {
    const parsed = ts.createSourceFile('channel.ts', `(${channel[1]})`, ts.ScriptTarget.Latest);
    const statement = parsed.statements[0];
    return (
      statement !== undefined &&
      ts.isExpressionStatement(statement) &&
      readsRuntimeData(statement.expression)
    );
  });
}

/** AST names and channel labels cannot paint. CSS strings and paint values still can. */
function codeColourContexts(
  source: string,
  relPath: string,
): {
  ignored: Array<{ start: number; end: number }>;
  paint: Array<{ start: number; end: number }>;
} {
  const file = ts.createSourceFile(
    relPath,
    source,
    ts.ScriptTarget.Latest,
    true,
    relPath.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const spans: Array<{ start: number; end: number }> = [];
  const paints: Array<{ start: number; end: number }> = [];
  const paintProperty =
    /^(?:[\w-]*color|fill|stroke|background(?:image)?|border(?:top|right|bottom|left|block|inline)?|outline|boxshadow|textshadow|stop-color|flood-color|lighting-color)$/i;
  const propertyName = (node: ts.PropertyName | ts.JsxAttributeName): string =>
    ts.isIdentifier(node) || ts.isStringLiteral(node) ? node.text : node.getText(file);
  const context = (node: ts.Node): 'paint' | 'data' | 'unknown' => {
    let value = node;
    for (let parent = value.parent; parent; parent = value.parent) {
      if (ts.isConditionalExpression(parent) && parent.condition === value) return 'data';
      if (ts.isPropertyAssignment(parent))
        return parent.initializer === value && paintProperty.test(propertyName(parent.name))
          ? 'paint'
          : 'data';
      if (ts.isJsxAttribute(parent))
        return paintProperty.test(propertyName(parent.name)) ? 'paint' : 'data';
      if (ts.isVariableDeclaration(parent))
        return ts.isIdentifier(parent.name) && paintProperty.test(parent.name.text)
          ? 'paint'
          : 'data';
      if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken)
        return parent.right === value &&
          ts.isPropertyAccessExpression(parent.left) &&
          paintProperty.test(parent.left.name.text)
          ? 'paint'
          : 'unknown';
      if (
        ts.isJsxExpression(parent) ||
        ts.isConditionalExpression(parent) ||
        ts.isParenthesizedExpression(parent) ||
        ts.isAsExpression(parent) ||
        ts.isTypeAssertionExpression(parent) ||
        ts.isSatisfiesExpression(parent) ||
        ts.isNonNullExpression(parent) ||
        ts.isArrayLiteralExpression(parent) ||
        ts.isBinaryExpression(parent)
      ) {
        value = parent;
        continue;
      }
      if (ts.isLiteralTypeNode(parent) || ts.isImportDeclaration(parent)) return 'data';
      return 'unknown';
    }
    return 'unknown';
  };
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) spans.push({ start: node.getStart(file), end: node.end });
    if (ts.isStringLiteral(node) && colourNames.has(node.text.toLowerCase())) {
      const kind = context(node);
      if (kind === 'data') spans.push({ start: node.getStart(file), end: node.end });
      if (kind === 'paint') paints.push({ start: node.getStart(file), end: node.end });
    }
    ts.forEachChild(node, visit);
  };
  // A bare CSS declaration supplied by a scanner probe is also a JS label.
  // Keep those fragments governed; only real code statements supply AST exclusions.
  for (const statement of file.statements)
    if (!ts.isLabeledStatement(statement) && !ts.isBlock(statement)) visit(statement);
  return { ignored: spans, paint: paints };
}

// Structural focus rings are not elevation. Commas in var() and colours stay inside their layer.
function hardcodedShadow(value: string): boolean {
  return list.comma(value).some((layer) => {
    if (/^0\s+0\s+0\s+(?:\d+(?:\.\d+)?(?:px|rem)\s+)?var\(\s*--lab-/.test(layer)) return false;
    if (/^var\(\s*--lab-(?!(?:elevation|shadow)-)/.test(layer)) return true;
    // A length in a token fallback also hardcodes the geometry; a digit in its name does not.
    let fixed = false;
    tokenize(layer, (type, start, end) => {
      if (
        type === tokenTypes.Dimension &&
        lexer.matchType('length', layer.slice(start, end)).matched
      )
        fixed = true;
    });
    return fixed;
  });
}

export function scanSource(relPath: string, source: string): Violation[] {
  if (contracts.includes(relPath)) return [];
  const checkColours = !relPath.startsWith('apps/docs/') && !palettes.includes(relPath);
  const checkShadows = relPath !== 'packages/shadow/src/generate-css.ts';
  if (!(checkColours ? paintCandidate : shadowCandidate).test(source)) return [];
  const isCss = relPath.endsWith('.css');
  const clean = stripComments(source, !isCss);
  const analyzed = analyzeCssSource(
    clean,
    !isCss,
    (text) => /mask|forced-colors/i.test(text) || shadowCandidate.test(text),
  );
  const out: Violation[] = [];
  const lineAt = (index: number): number =>
    clean.slice(0, analyzed.sourceIndex(index)).split('\n').length;
  for (const { property, value, start } of analyzed.declarations) {
    if (checkShadows && property === 'box-shadow' && hardcodedShadow(value)) {
      out.push({
        file: relPath,
        line: lineAt(start),
        token: property,
        snippet: value.slice(0, 120),
      });
    }
  }
  if (!checkColours) return out;
  const text = blankLicensedSpans(analyzed.text, relPath);
  // Parse code contexts only if the colour matchers find a candidate.
  let code: ReturnType<typeof codeColourContexts> | undefined;
  // System colours deliberately follow the user's forced palette, not Lab UI's
  // theme. Only this media condition licenses them; literal paints remain errors.
  const forcedColours = analyzed.declarations.filter(
    (declaration) =>
      declaration.complete && declaration.conditions.some((condition) => condition.forcedColours),
  );
  // Mask images describe coverage, not visible paint. Only complete declarations
  // prove that boundary; arbitrary template holes could terminate the rule.
  // Keep chromatic literals and functional colour expressions governed.
  // https://www.w3.org/TR/css-masking-1/#MaskValues
  const coverageMasks = analyzed.declarations.filter(
    (declaration) =>
      declaration.complete && /^(?:-webkit-)?mask(?:-image)?$/.test(declaration.property),
  );
  for (const re of paints) {
    const gated = valueGated.includes(re);
    re.lastIndex = 0;
    for (let m = re.exec(text); m !== null; m = re.exec(text)) {
      if (!isCss) code ??= codeColourContexts(text, relPath);
      if (code?.ignored.some((span) => m.index >= span.start && m.index < span.end)) continue;
      if (
        /^(?:black|white|#000(?:000)?|#fff(?:fff)?)$/i.test(m[0]) &&
        coverageMasks.some(
          (declaration) => m.index >= declaration.start && m.index < declaration.end,
        )
      )
        continue;
      // These are JS property/index expressions, not CSS named colour values.
      if (!isCss && gated && /^\s*[.[]/.test(text.slice(m.index + m[0].length))) continue;
      if (
        re === VALUE_SYSTEM_RE &&
        forcedColours.some((block) => m.index >= block.start && m.index < block.end)
      )
        continue;
      // A serializer receives every channel from computed data. Keep partially
      // literal colours visible to the scanner, including numeric alpha.
      if (!isCss && re === FUNCTIONAL_HEX_RE && isComputedColour(text.slice(m.index))) continue;
      // CSS functions such as tan() are not named colour values.
      if (gated && text[m.index + m[0].length] === '(') continue;
      if (
        gated &&
        !code?.paint.some((span) => m.index >= span.start && m.index < span.end) &&
        !isColourValuePosition(text, m.index)
      )
        continue;
      out.push({
        file: relPath,
        line: lineAt(m.index),
        token: m[0].trim(),
        snippet: text.slice(Math.max(0, m.index - 16), m.index + m[0].length + 8).trim(),
      });
    }
  }
  return out;
}
