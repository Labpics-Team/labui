import assert from 'node:assert/strict';
import { copyFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repositoryRoot } from './workspace.mjs';

const directory = process.cwd();
const manifest = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
assert(!manifest.private && manifest.exports, 'Only a public SDK package can be packed');
if (manifest.license === 'MIT')
  await copyFile(join(repositoryRoot, 'LICENSE'), join(directory, 'LICENSE'));
