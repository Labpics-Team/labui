import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { runPnpm } from '../packages/consumer.mjs';
import { repositoryRoot } from '../packages/workspace.mjs';

export function releaseOptions(extra = {}) {
  return parseArgs({
    options: { dir: { type: 'string', default: join(repositoryRoot, 'dist/release') }, ...extra },
  }).values;
}

export function archiveName(manifest) {
  return `${manifest.name.replace('@', '').replace('/', '-')}-${manifest.version}.tgz`;
}

export function packArchives(manifests, directory) {
  assert(manifests.length, 'No SDK packages selected');
  const output = runPnpm(
    [
      '--recursive',
      '--workspace-concurrency=1',
      ...manifests.flatMap(({ name }) => ['--filter', name]),
      '--fail-if-no-match',
      'pack',
      '--pack-destination',
      directory,
      '--json',
    ],
    repositoryRoot,
  );
  // pnpm returns one object for a single match. A stale file cannot stand in for a missed pack.
  const packed = [JSON.parse(output)].flat();
  assert.deepEqual(
    packed.map(({ filename }) => resolve(filename)).sort(),
    manifests.map((manifest) => join(directory, archiveName(manifest))).sort(),
    'Expected one fresh archive for every selected package',
  );
}

export async function integrity(path) {
  return `sha512-${createHash('sha512')
    .update(await readFile(path))
    .digest('base64')}`;
}

export function archiveManifest(path) {
  return JSON.parse(
    execFileSync('tar', ['-xOf', path, 'package/package.json'], { encoding: 'utf8' }),
  );
}

export function archiveFiles(path) {
  return new Set(
    execFileSync('tar', ['-tzf', path], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
      .trim()
      .split('\n')
      .map((file) => file.replace(/^package\//, '')),
  );
}

function targets(value) {
  if (typeof value === 'string') return [value];
  assert(value && !Array.isArray(value), 'Expected explicit conditional exports');
  return Object.values(value).flatMap(targets);
}

export function assertArchive(manifest, files) {
  assert.equal(manifest.private, false, `${manifest.name}: package is private`);
  assert.equal(manifest.publishConfig?.access, 'public', `${manifest.name}: access`);
  assert(manifest.license, `${manifest.name}: licence missing`);
  assert(
    files.has(manifest.license === 'MIT' ? 'LICENSE' : 'OFL.txt'),
    `${manifest.name}: licence text missing`,
  );
  for (const [name, range] of Object.entries({
    ...manifest.dependencies,
    ...manifest.optionalDependencies,
    ...manifest.peerDependencies,
  }))
    assert(
      !/^(?:workspace:|link:|file:)/.test(range),
      `${manifest.name}: local dependency ${name}`,
    );
  for (const target of targets(manifest.exports)) {
    assert(
      target.startsWith('./') && !target.includes('..'),
      `${manifest.name}: invalid export ${target}`,
    );
    const path = target.slice(2);
    if (!path.includes('*')) assert(files.has(path), `${manifest.name}: missing export ${target}`);
    else {
      const [prefix, suffix] = path.split('*');
      assert(
        [...files].some((file) => file.startsWith(prefix) && file.endsWith(suffix)),
        `${manifest.name}: empty export ${target}`,
      );
    }
  }
}

export async function loadRelease(directory) {
  const root = resolve(directory);
  const release = JSON.parse(await readFile(join(root, 'release.json'), 'utf8'));
  assert.equal(release.schemaVersion, 1);
  assert(release.packages.length > 0, 'Release contains no packages');
  const names = new Set();
  const versions = new Map(release.packages.map(({ name, version }) => [name, version]));
  for (const record of release.packages) {
    assert.equal(record.archive, basename(record.archive), 'Archive filename must be local');
    assert(!names.has(record.name), `Duplicate package: ${record.name}`);
    names.add(record.name);
    const path = join(root, record.archive);
    assert.equal(await integrity(path), record.integrity, `Archive changed: ${record.name}`);
    const manifest = archiveManifest(path);
    assert.equal(manifest.name, record.name);
    assert.equal(manifest.version, record.version);
    assertArchive(manifest, archiveFiles(path));
    for (const [name, range] of Object.entries({
      ...manifest.dependencies,
      ...manifest.optionalDependencies,
      ...manifest.peerDependencies,
    })) {
      if (!versions.has(name)) continue;
      assert.equal(
        range,
        versions.get(name),
        `${manifest.name}: ${name} must reference its released version; use workspace:*`,
      );
    }
  }
  return release;
}

export async function loadVerifiedRelease(directory) {
  const release = await loadRelease(directory);
  const verified = JSON.parse(await readFile(join(directory, 'verified.json'), 'utf8'));
  assert.equal(
    verified.releaseIntegrity,
    await integrity(join(directory, 'release.json')),
    'Run release:verify for this archive set',
  );
  assert.deepEqual(
    verified.packages,
    release.packages.map(({ name, version, integrity }) => ({ name, version, integrity })),
  );
  return release;
}
