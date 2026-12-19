import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { repositoryRoot, workspacePackages } from '../../../scripts/packages/workspace.mjs';

const directory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestFile = join(directory, 'package.json');
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

function targetPath(source, stem) {
  if (/\.d\.(?:ts|mts|cts)$/.test(source))
    return `./dist/${stem}${source.match(/\.d\.(?:ts|mts|cts)$/)[0]}`;
  if (/\.cjs$/.test(source)) return `./dist/${stem}.cjs`;
  if (/\.(?:js|mjs)$/.test(source)) return `./dist/${stem}.js`;
  return `./dist/${stem}`;
}

function mapTargets(value, stem) {
  if (typeof value === 'string') return targetPath(value, stem);
  assert(value && !Array.isArray(value), `Unsupported export fallback: ${stem}`);
  return Object.fromEntries(
    Object.entries(value).map(([condition, target]) => [condition, mapTargets(target, stem)]),
  );
}

function leaves(value) {
  return typeof value === 'string' ? [value] : Object.values(value).flatMap(leaves);
}

function substitute(value, match) {
  return typeof value === 'string'
    ? value.replaceAll('*', match)
    : Object.fromEntries(
        Object.entries(value).map(([key, target]) => [key, substitute(target, match)]),
      );
}

export async function publicEntryPlan() {
  const packages = (await workspacePackages()).filter(({ manifest }) => manifest.labui);
  const registry = JSON.parse(
    await readFile(join(repositoryRoot, 'catalog/registry.json'), 'utf8'),
  );
  const components = registry.families.flatMap((family) => (family.web ? [family.web] : []));
  const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
  const exports = {};
  const dependencies = {};
  const peerDependencies = {};
  const peerDependenciesMeta = {};
  const entries = [];
  const prefixes = new Set();
  let defaults = 0;
  for (const pkg of packages) {
    const { name, labui } = pkg.manifest;
    assert(!pkg.manifest.private, `Public entry cannot expose a private package: ${name}`);
    assert(/^[a-z][a-z-]*$/.test(labui.entry), `${name}: invalid public entry`);
    assert(!prefixes.has(labui.entry), `Duplicate public entry: ${labui.entry}`);
    prefixes.add(labui.entry);
    if (labui.default) defaults++;
    if (labui.optional) {
      peerDependencies[name] = 'workspace:*';
      peerDependenciesMeta[name] = { optional: true };
    } else dependencies[name] = 'workspace:*';
    for (const [subpath, target] of Object.entries(pkg.manifest.exports)) {
      if (subpath === './package.json') continue;
      const suffix = subpath === '.' ? '' : subpath.slice(2);
      const stem = `${labui.entry}/${suffix || 'index'}`;
      exports[`./${labui.entry}${suffix ? `/${suffix}` : ''}`] = mapTargets(target, stem);
      if (labui.default) exports[subpath] = mapTargets(target, stem);
      // Wildcard component exports follow the semantic catalog, never a second list.
      if (subpath.includes('*') && typeof target !== 'string') {
        for (const component of components)
          entries.push({
            pkg,
            subpath: subpath.replace('*', component.subpath),
            stem: stem.replace('*', component.subpath),
            target: substitute(target, component.subpath),
          });
      } else if (subpath === './*.astro') {
        // Copied wrappers resolve their client script from the umbrella package.
        const hydration = '@lit-labs/ssr-client';
        const version = pkg.manifest.dependencies?.[hydration];
        assert(version, `${name}: missing ${hydration} dependency for copied Astro wrappers`);
        dependencies[hydration] = version;
        for (const component of components)
          entries.push({
            pkg,
            subpath: subpath.replace('*', component.reactExport),
            stem: stem.replace('*', component.reactExport),
            target: target.replace('*', component.reactExport),
          });
      } else entries.push({ pkg, subpath, stem, target });
    }
  }
  assert.equal(defaults, 1, 'Exactly one package defines the default public entry');
  exports['./styles.css'] = './dist/styles.css';
  exports['./package.json'] = './package.json';
  return {
    manifest: { ...manifest, exports, dependencies, peerDependencies, peerDependenciesMeta },
    entries,
    packages,
  };
}

async function files(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...(await files(path)));
    else if (entry.isFile()) result.push(path);
  }
  return result;
}

const copied = new Set();
async function copyAsset(source, destination, packageRoot) {
  assert(!relative(packageRoot, source).startsWith(`..${sep}`), `Asset outside package: ${source}`);
  const key = `${source}\0${destination}`;
  if (copied.has(key)) return;
  copied.add(key);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
  if (!source.endsWith('.css')) return;
  const css = await readFile(source, 'utf8');
  for (const match of css.matchAll(
    /@import\s+["']([^"']+)["']|url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/g,
  )) {
    const value = match[1] ?? match[2] ?? match[3] ?? match[4];
    if (/^(?:[a-z]+:|\/|#)/i.test(value)) continue;
    const path = value.split(/[?#]/)[0];
    await copyAsset(
      resolve(dirname(source), path),
      resolve(dirname(destination), path),
      packageRoot,
    );
  }
}

async function writeEntry({ pkg, subpath, stem, target }) {
  const specifier = pkg.manifest.name + (subpath === '.' ? '' : subpath.slice(1));
  for (const source of new Set(leaves(target))) {
    const destination = resolve(directory, targetPath(source, stem));
    if (source.includes('*')) {
      const [prefix, suffix] = source.split('*');
      const base = resolve(pkg.directory, dirname(prefix));
      for (const file of await files(base)) {
        const path = `./${relative(pkg.directory, file).split(sep).join('/')}`;
        if (!path.startsWith(prefix) || !path.endsWith(suffix)) continue;
        const match = path.slice(prefix.length, suffix ? -suffix.length : undefined);
        await copyAsset(file, destination.replace('*', match), pkg.directory);
      }
    } else if (/\.(?:js|mjs|cjs|d\.ts|d\.mts|d\.cts)$/.test(source)) {
      let contents = `export * from ${JSON.stringify(specifier)};\n`;
      if (source.endsWith('.cjs'))
        contents = `module.exports = require(${JSON.stringify(specifier)});\n`;
      if (source.endsWith('.d.cts'))
        contents = `import entry = require(${JSON.stringify(specifier)});\nexport = entry;\n`;
      if (pkg.manifest.labui.entry === 'react' && !source.includes('.d.'))
        contents = `'use client';\n${contents}`;
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, contents);
    } else await copyAsset(resolve(pkg.directory, source), destination, pkg.directory);
  }
}

async function main() {
  const plan = await publicEntryPlan();
  const current = JSON.parse(await readFile(manifestFile, 'utf8'));
  if (process.argv.includes('--check')) {
    assert.deepEqual(current, plan.manifest, 'Run pnpm --filter @labpics/ui generate');
    console.info('Public package entries match package manifests and the catalog.');
    return;
  }
  if (!isDeepStrictEqual(current, plan.manifest))
    await writeFile(manifestFile, serialize(plan.manifest));
  if (process.argv.includes('--manifest')) return;
  await rm(join(directory, 'dist'), { recursive: true, force: true });
  for (const entry of plan.entries) await writeEntry(entry);
  await copyFile(join(directory, 'styles.css'), join(directory, 'dist/styles.css'));
  // Fonts remain under their original OFL licences after their assets are copied.
  for (const pkg of plan.packages.filter(({ manifest }) => manifest.license === 'OFL-1.1'))
    for (const file of pkg.manifest.files ?? [])
      if (/^(?:OFL|LICENSE)(?:[.-]|$)/.test(file))
        await copyAsset(
          join(pkg.directory, file),
          join(directory, 'dist', pkg.manifest.labui.entry, file),
          pkg.directory,
        );
  console.info(
    `Public entry built from ${plan.packages.length} packages and ${plan.entries.length} exports.`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
