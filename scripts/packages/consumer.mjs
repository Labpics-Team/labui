import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { repositoryRoot } from './workspace.mjs';

const corepack = join(
  dirname(process.execPath),
  process.platform === 'win32'
    ? 'node_modules/corepack/dist/pnpm.js'
    : '../lib/node_modules/corepack/dist/pnpm.js',
);

export function runPnpm(args, cwd) {
  return execFileSync(process.execPath, [corepack, ...args], {
    cwd,
    stdio: 'pipe',
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 16 * 1024 * 1024,
  });
}

export async function writePackedConsumerProject(
  consumer,
  { name, dependencies, overrides, noHoist = false, autoInstallPeers },
) {
  const { packageManager } = JSON.parse(
    await readFile(join(repositoryRoot, 'package.json'), 'utf8'),
  );
  assert.match(packageManager, /^pnpm@\d+\.\d+\.\d+(?:[-+].+)?$/, 'The project must pin pnpm');
  await writeFile(
    join(consumer, 'package.json'),
    `${JSON.stringify({ name, private: true, type: 'module', packageManager, dependencies }, null, 2)}\n`,
  );
  // Tarball overrides cover transitive workspace dependencies without source aliases.
  const layout = noHoist ? { nodeLinker: 'isolated', hoist: false } : {};
  await writeFile(
    join(consumer, 'pnpm-workspace.yaml'),
    `${JSON.stringify({ packages: ['.'], ...layout, autoInstallPeers, overrides }, null, 2)}\n`,
  );
}
