import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { integrity, loadRelease, releaseOptions } from './artifacts.mjs';

// Keep external effects at one boundary so the exact release path can run offline.
export async function publishRelease(
  options,
  {
    npm = (args, settings) => execFileSync('npm', args, settings),
    request = globalThis.fetch,
    pause = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds)),
    log = console.info,
    environment = process.env,
  } = {},
) {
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
  if (environment.GITHUB_ACTIONS === 'true') {
    assert.equal(environment.GITHUB_REF, 'refs/heads/main', 'Automated publication runs from main');
    assert.equal(
      environment.GITHUB_SHA,
      release.source.revision,
      'Archive source must match the workflow revision',
    );
  }
  const version = npm(['--version'], { encoding: 'utf8' }).trim();
  const stableVersion = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  const [major, minor] = stableVersion?.slice(1).map(Number) ?? [];
  assert(
    major > 12 || (major === 12 && minor >= 2) || (major === 11 && minor >= 21),
    'Trusted publishing with dist-tags needs npm ^11.21.0 or >=12.2.0',
  );
  const registry = async (path) => {
    const response = await request(`https://registry.npmjs.org/${path}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 404) return null;
    assert(response.ok, `${path}: registry returned ${response.status}`);
    return response.json();
  };
  const metadata = (record) => registry(`${encodeURIComponent(record.name)}/${record.version}`);
  const tags = (record) => registry(`-/package/${encodeURIComponent(record.name)}/dist-tags`);
  const confirm = async (read, matches, message) => {
    for (let attempt = 0; attempt < 5; attempt++) {
      if (matches(await read())) return;
      if (attempt < 4) await pause(2000);
    }
    assert.fail(message);
  };
  const pending = [];
  // Resolve every immutable-version conflict before the first publication or tag change.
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
      log(`Already published: ${record.name}@${record.version}`);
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
    npm(args, { stdio: 'inherit' });
    if (options['dry-run']) continue;
    await confirm(
      () => metadata(record),
      (published) => published?.dist?.integrity === record.integrity,
      `${record.name}: registry has not confirmed the verified archive`,
    );
  }
  if (!options['dry-run']) {
    // Matching immutable bytes do not imply that a mutable distribution tag is correct.
    for (const record of release.packages) {
      if ((await tags(record))?.[options.tag] === record.version) continue;
      npm(['dist-tag', 'add', `${record.name}@${record.version}`, options.tag], {
        stdio: 'inherit',
      });
    }
    // Confirm the entire set, including versions reused from an earlier release attempt.
    for (const record of release.packages) {
      await confirm(
        () => tags(record),
        (current) => current?.[options.tag] === record.version,
        `${record.name}: registry has not confirmed npm tag ${options.tag} -> ${record.version}`,
      );
    }
  }
  const message = options['dry-run']
    ? `Prepared ${pending.length} new packages; would confirm all ${release.packages.length} packages with npm tag ${options.tag}.`
    : `Published ${pending.length} new packages; confirmed all ${release.packages.length} packages with npm tag ${options.tag}.`;
  log(message);
  if (environment.GITHUB_STEP_SUMMARY)
    await appendFile(
      environment.GITHUB_STEP_SUMMARY,
      `## npm release\n\n${message}\n\n${release.packages.map((record) => `- ${record.name}@${record.version}`).join('\n')}\n`,
    );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await publishRelease(
    releaseOptions({
      tag: { type: 'string', default: 'next' },
      'dry-run': { type: 'boolean', default: false },
    }),
  );
}
