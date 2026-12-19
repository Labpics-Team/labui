import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** Package manifests define the delivery inventory; no second package list. */
export async function workspacePackages() {
  const entries = await readdir(join(repositoryRoot, 'packages'), { withFileTypes: true });
  const packages = [];
  for (const entry of entries.filter((entry) => entry.isDirectory())) {
    const directory = join(repositoryRoot, 'packages', entry.name);
    const manifest = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
    packages.push({ directory, folder: entry.name, manifest });
  }
  return packages.sort((a, b) => a.manifest.name.localeCompare(b.manifest.name));
}

export async function publicPackages() {
  const packages = (await workspacePackages()).filter(
    ({ manifest }) => !manifest.private && manifest.exports,
  );
  const names = new Set(packages.map(({ manifest }) => manifest.name));
  for (const { manifest } of packages) {
    assert.equal(manifest.publishConfig?.access, 'public', `${manifest.name}: public access`);
    for (const [name, range] of Object.entries({
      ...manifest.dependencies,
      ...manifest.optionalDependencies,
      ...manifest.peerDependencies,
    })) {
      if (range.startsWith('workspace:'))
        assert(names.has(name), `${manifest.name}: unpublished workspace dependency ${name}`);
    }
  }
  return packages;
}

/** Dependencies are packed/published before their consumers, including optional renderers. */
export function dependencyOrder(packages) {
  const byName = new Map(packages.map((entry) => [entry.manifest.name, entry]));
  const ordered = [];
  const visiting = new Set();
  const visited = new Set();
  const visit = (entry) => {
    const { name } = entry.manifest;
    if (visited.has(name)) return;
    assert(!visiting.has(name), `Public package dependency cycle: ${name}`);
    visiting.add(name);
    for (const dependency of Object.keys({
      ...entry.manifest.dependencies,
      ...entry.manifest.optionalDependencies,
      ...entry.manifest.peerDependencies,
    })) {
      const target = byName.get(dependency);
      if (target) visit(target);
    }
    visiting.delete(name);
    visited.add(name);
    ordered.push(entry);
  };
  for (const entry of packages) visit(entry);
  return ordered;
}
