import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

type Condition = string | { [condition: string]: Condition };
interface Pair {
  source: string;
  target: string;
  declaration: boolean;
}

function entries(value: Condition): Pair[] {
  if (typeof value === 'string') return [];
  const pairs: Pair[] = [];
  if (value.import && value.require) {
    const source = value.import;
    const target = value.require;
    if (typeof source === 'object' && typeof target === 'object') {
      for (const key of ['default', 'types']) {
        const from = source[key];
        const to = target[key];
        if (typeof from === 'string' && typeof to === 'string')
          pairs.push({ source: from, target: to, declaration: key === 'types' });
      }
    } else if (typeof source === 'string' && typeof target === 'string') {
      pairs.push({ source, target, declaration: false });
    }
  }
  return [...pairs, ...Object.values(value).flatMap(entries)];
}

async function files(directory: string): Promise<string[]> {
  const result: string[] = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, item.name);
    if (item.isDirectory()) result.push(...(await files(path)));
    else if (item.isFile()) result.push(path);
  }
  return result;
}

/** One ESM execution/type identity; CJS uses the Node 22 require(ESM) contract. */
export async function writeCommonJSFacades(directory = process.cwd()): Promise<void> {
  const manifest = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8')) as {
    type?: string;
    exports: Record<string, Condition>;
  };
  assert.equal(manifest.type, 'module', 'The canonical SDK implementation is ESM');
  const pairs = Object.values(manifest.exports).flatMap(entries);
  const output = await files(join(directory, 'dist'));
  // tsup preserves old declaration files while its DTS worker runs. Remove the
  // obsolete CJS copies; that worker now emits only the canonical ESM graph.
  for (const file of output.filter((file) => /(?:\.cjs(?:\.map)?|\.d\.cts)$/.test(file)))
    await rm(file);
  for (const pair of pairs) {
    let matches = [''];
    if (pair.source.includes('*')) {
      // JS finishes before the DTS worker. Derive declaration facades from the
      // corresponding JS entries, so there is no timing dependency on that worker.
      const source = pair.declaration
        ? pair.source.replace(/\.d\.(?:ts|mts)$/, '.js')
        : pair.source;
      const [prefix = '', suffix = ''] = resolve(directory, source).split('*');
      matches = output
        .filter((file) => file.startsWith(prefix) && file.endsWith(suffix))
        .map((file) => file.slice(prefix.length, suffix ? -suffix.length : undefined));
      assert(matches.length > 0, `No emitted entries for ${pair.source}`);
    }
    for (const match of matches) {
      const target = resolve(directory, pair.target.replace('*', match));
      const source = resolve(directory, pair.source.replace('*', match));
      const relativeSource = relative(dirname(target), source)
        .split(sep)
        .join('/')
        .replace(/\.d\.(?:ts|mts)$/, '.js');
      const specifier = relativeSource.startsWith('.') ? relativeSource : `./${relativeSource}`;
      const contents = pair.declaration
        ? `import * as entry from ${JSON.stringify(specifier)};\nexport = entry;\n`
        : `module.exports = require(${JSON.stringify(specifier)});\n`;
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, contents);
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await writeCommonJSFacades(resolve(process.argv[2] ?? process.cwd()));
