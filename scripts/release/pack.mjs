import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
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
const manifests = packages.map(({ manifest }) => manifest);
packArchives(manifests, directory);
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
