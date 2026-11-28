import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { integrity, loadRelease, releaseOptions } from './artifacts.mjs';

const options = releaseOptions({
  tag: { type: 'string', default: 'next' },
  'dry-run': { type: 'boolean', default: false },
});
const directory = resolve(options.dir);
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
assert.equal(release.source.dirty, false, 'Publish archives built from a committed source tree');
assert(/^[a-z][a-z0-9-]*$/.test(options.tag), 'Use an explicit npm dist-tag');
if (process.env.GITHUB_ACTIONS === 'true') {
  assert.equal(process.env.GITHUB_REF, 'refs/heads/main', 'Automated publication runs from main');
  assert.equal(
    process.env.GITHUB_SHA,
    release.source.revision,
    'Archive source must match the workflow revision',
  );
}
const [major, minor, patch] = execFileSync('npm', ['--version'], { encoding: 'utf8' })
  .trim()
  .split('.')
  .map(Number);
assert(
  major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1))),
  'Trusted publishing needs npm >=11.5.1',
);
const metadata = async (record) => {
  const response = await fetch(
    `https://registry.npmjs.org/${encodeURIComponent(record.name)}/${record.version}`,
    { signal: AbortSignal.timeout(15000) },
  );
  if (response.status === 404) return null;
  assert(response.ok, `${record.name}: registry returned ${response.status}`);
  return response.json();
};
const pending = [];
// Resolve every immutable-version conflict before publishing the first package.
for (const record of release.packages) {
  assert(record.version !== '0.0.0', `${record.name}: select a release version with Changesets`);
  assert(
    !(record.version.includes('-') && options.tag === 'latest'),
    'Prereleases need their own dist-tag',
  );
  const existing = await metadata(record);
  if (existing) {
    assert.equal(
      existing.dist.integrity,
      record.integrity,
      `${record.name}@${record.version} already contains different bytes`,
    );
    console.info(`Already published: ${record.name}@${record.version}`);
  } else pending.push(record);
}
for (const record of pending) {
  const args = [
    'publish',
    join(directory, record.archive),
    '--access',
    'public',
    '--tag',
    options.tag,
    '--ignore-scripts',
  ];
  if (options['dry-run']) args.push('--dry-run');
  execFileSync('npm', args, { stdio: 'inherit' });
  if (options['dry-run']) continue;
  let published;
  for (let attempt = 0; attempt < 5; attempt++) {
    published = await metadata(record);
    if (published) break;
    await new Promise((done) => setTimeout(done, 2000));
  }
  assert.equal(
    published?.dist?.integrity,
    record.integrity,
    `${record.name}: registry has not confirmed the verified archive`,
  );
}
const message = `${options['dry-run'] ? 'Prepared' : 'Published'} ${pending.length} packages with npm tag ${options.tag}.`;
console.info(message);
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(
    process.env.GITHUB_STEP_SUMMARY,
    `## npm release\n\n${message}\n\n${release.packages.map((record) => `- ${record.name}@${record.version}`).join('\n')}\n`,
  );
