import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

// Invoke the installed, official tsup CLI. Core's shared DTS graph exceeds Node's
// default ~2 GiB heap; the explicit ceiling applies only to this build process.
const require = createRequire(resolve('package.json'));
const manifestPath = require.resolve('tsup/package.json');
const { bin } = JSON.parse(readFileSync(manifestPath, 'utf8'));
assert.equal(typeof bin.tsup, 'string', 'The installed tsup package must expose its CLI');
const result = spawnSync(
  process.execPath,
  ['--max-old-space-size=4096', resolve(dirname(manifestPath), bin.tsup), ...process.argv.slice(2)],
  { stdio: 'inherit', windowsHide: true },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
