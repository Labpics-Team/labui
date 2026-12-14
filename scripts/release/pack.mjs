import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runPnpm } from '../packages/consumer.mjs';
import { dependencyOrder, publicPackages, repositoryRoot } from '../packages/workspace.mjs';
import {
  archiveFiles,
  archiveManifest,
  archiveName,
  assertArchive,
  integrity,
  packArchives,
  releaseOptions,
} from './artifacts.mjs';

const directory = resolve(releaseOptions().dir);
await mkdir(directory, { recursive: true });
const packages = dependencyOrder(await publicPackages());
const rootManifest = JSON.parse(await readFile(join(repositoryRoot, 'package.json'), 'utf8'));
const registry = JSON.parse(await readFile(join(repositoryRoot, 'catalog/registry.json'), 'utf8'));
const components = registry.families.flatMap((family) => (family.web ? [family.web] : []));
const records = [];
const started = performance.now();
const manifests = packages.map(({ manifest }) => manifest);
packArchives(manifests, directory);
const elapsed = performance.now() - started;
const before = await mkdtemp(join(tmpdir(), 'labui-per-package-'));
try {
  const previous = performance.now();
  for (const entry of packages) {
    runPnpm(['pack', '--pack-destination', before], entry.directory);
  }
  const perPackage = performance.now() - previous;
  const expected = packages.map(({ manifest }) => archiveName(manifest)).sort();
  assert.deepEqual((await readdir(before)).sort(), expected);
  assert.deepEqual((await readdir(directory)).sort(), expected);
  for (const filename of expected) {
    assert.equal(
      await integrity(join(directory, filename)),
      await integrity(join(before, filename)),
      filename,
    );
  }
  console.info('Identical SDK archives', expected.length, { perPackage, recursive: elapsed });
} finally {
  await rm(before, { recursive: true, force: true });
}
for (const entry of packages) {
  const archive = archiveName(entry.manifest);
  const path = join(directory, archive);
  const manifest = archiveManifest(path);
  assertArchive(manifest, archiveFiles(path));
  assert.equal(manifest.name, entry.manifest.name);
  assert.equal(manifest.version, entry.manifest.version);
  records.push({
    name: manifest.name,
    version: manifest.version,
    archive,
    integrity: await integrity(path),
  });
  console.info(`Packed ${manifest.name}@${manifest.version}`);
}
const source = {
  revision: execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: repositoryRoot,
    encoding: 'utf8',
  }).trim(),
  dirty: Boolean(
    execFileSync('git', ['status', '--porcelain'], {
      cwd: repositoryRoot,
      encoding: 'utf8',
    }).trim(),
  ),
};
await writeFile(
  join(directory, 'release.json'),
  `${JSON.stringify({ schemaVersion: 1, source, packageManager: rootManifest.packageManager, components, packages: records }, null, 2)}\n`,
);
console.info(`Packed ${records.length} public packages in ${directory}`);
