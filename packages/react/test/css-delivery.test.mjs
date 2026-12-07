import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'tsup';

test('every public Core stylesheet survives production React style injection', async () => {
  const core = fileURLToPath(new URL('../../core/', import.meta.url));
  const manifest = JSON.parse(await readFile(join(core, 'package.json'), 'utf8'));
  const styles = Object.entries(manifest.exports).filter(([name]) => name.endsWith('.css'));
  assert(styles.length > 0, 'The test must cover the exported stylesheet inventory');
  const directory = await mkdtemp(join(tmpdir(), 'labui-css-delivery-'));
  const key = `__${basename(directory).replaceAll('-', '_')}`;
  try {
    await writeFile(join(directory, 'package.json'), '{"type":"module"}');
    const entry = {};
    for (const [name, target] of styles) {
      assert.equal(typeof target, 'string', `${name}: expected a stylesheet export`);
      const file = `${name.slice(2, -4).replaceAll('/', '-')}.js`;
      const path = join(directory, file);
      await writeFile(
        path,
        `import ${JSON.stringify(join(core, target))}; export const stylesheet = ${JSON.stringify(name)};`,
      );
      entry[file.slice(0, -3)] = path;
    }
    // Use the same official tsup CSS-to-JS pipeline as the renderer. A native
    // CSS loader alone does not exercise the injected module's sideEffects flag.
    await build({
      entry,
      config: false,
      outDir: join(directory, 'dist'),
      format: ['esm'],
      dts: false,
      clean: true,
      splitting: false,
      minify: true,
      treeshake: true,
      silent: true,
      noExternal: [/\.css$/],
      loader: { '.woff2': 'file', '.png': 'file', '.webp': 'file', '.svg': 'file' },
      injectStyle: (css) => `globalThis[${JSON.stringify(key)}].push(${css});`,
    });
    for (const [name] of styles) {
      globalThis[key] = [];
      const file = `${name.slice(2, -4).replaceAll('/', '-')}.js`;
      const entry = await import(pathToFileURL(join(directory, 'dist', file)).href);
      assert.equal(entry.stylesheet, name);
      assert(
        globalThis[key].some((css) => typeof css === 'string' && css.trim().length > 0),
        `${name}: production bundling discarded the imported stylesheet`,
      );
    }
  } finally {
    delete globalThis[key];
    await rm(directory, { recursive: true, force: true });
  }
});
