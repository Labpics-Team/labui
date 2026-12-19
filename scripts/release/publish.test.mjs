import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import { integrity } from './artifacts.mjs';
import { publishRelease } from './publish.mjs';

async function archives(t) {
  const directory = await mkdtemp(join(tmpdir(), 'labui-publish-contract-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const packages = [];
  for (const component of ['foundation', 'ui']) {
    const manifest = {
      name: `@release-fixture/${component}`,
      version: '1.2.3',
      private: false,
      license: 'MIT',
      publishConfig: { access: 'public' },
      exports: { '.': './index.js' },
      ...(packages.length ? { dependencies: { [packages[0].name]: packages[0].version } } : {}),
    };
    const staging = join(directory, component);
    await mkdir(join(staging, 'package'), { recursive: true });
    await writeFile(join(staging, 'package/package.json'), JSON.stringify(manifest));
    await writeFile(join(staging, 'package/index.js'), 'export const fixture = true;');
    await writeFile(join(staging, 'package/LICENSE'), 'MIT fixture');
    const archive = `${component}.tgz`;
    execFileSync('tar', ['-czf', join(directory, archive), '-C', staging, 'package']);
    packages.push({
      name: manifest.name,
      version: manifest.version,
      archive,
      integrity: await integrity(join(directory, archive)),
    });
  }
  const release = { schemaVersion: 1, source: { revision: 'fixture', dirty: false }, packages };
  await writeFile(join(directory, 'release.json'), JSON.stringify(release));
  await writeFile(
    join(directory, 'verified.json'),
    JSON.stringify({
      releaseIntegrity: await integrity(join(directory, 'release.json')),
      packages: packages.map(({ name, version, integrity }) => ({ name, version, integrity })),
    }),
  );
  return { directory, packages };
}

// Only external npm/HTTP/time/output effects are replaced. Archives, checksums,
// dependency ordering and the production publication path are real.
function registry(packages, { version = '11.21.3' } = {}) {
  const state = new Map();
  const commands = [];
  const reads = [];
  const messages = [];
  const waits = [];
  let blockTag = false;
  let corruptPublish = false;
  const seed = (record, tags = { next: record.version }) =>
    state.set(record.name, {
      versions: { [record.version]: record.integrity },
      tags: { ...tags },
    });
  const io = {
    environment: {},
    log: (message) => messages.push(message),
    pause: async (milliseconds) => waits.push(milliseconds),
    request: async (value) => {
      const url = new URL(value);
      assert.equal(url.origin, 'https://registry.npmjs.org');
      const parts = url.pathname.slice(1).split('/').map(decodeURIComponent);
      const isTagRead = parts[0] === '-' && parts[1] === 'package' && parts[3] === 'dist-tags';
      const name = isTagRead ? parts[2] : parts[0];
      reads.push({ name, tags: isTagRead });
      const current = state.get(name);
      const bytes = current?.versions[parts[1]];
      const data = isTagRead ? current?.tags : bytes ? { dist: { integrity: bytes } } : null;
      return data ? Response.json(data) : new Response(null, { status: 404 });
    },
    npm: (args) => {
      if (args[0] === '--version') return version;
      commands.push([...args]);
      if (args[0] === 'publish') {
        const record = packages.find((item) => item.archive === basename(args[1]));
        assert(record, 'Only the verified fixture archives can be published');
        assert(args.includes('--ignore-scripts'));
        if (args.includes('--dry-run')) return;
        seed(record, { [args[args.indexOf('--tag') + 1]]: record.version });
        if (corruptPublish) state.get(record.name).versions[record.version] = 'sha512-different';
        return;
      }
      assert.deepEqual(args.slice(0, 2), ['dist-tag', 'add']);
      const record = packages.find((item) => `${item.name}@${item.version}` === args[2]);
      assert(record, 'Only verified fixture versions can receive a tag');
      assert(state.get(record.name)?.versions[record.version]);
      if (!blockTag) state.get(record.name).tags[args[3]] = record.version;
    },
  };
  return {
    io,
    state,
    commands,
    reads,
    messages,
    waits,
    seed,
    blockTags: (value) => {
      blockTag = value;
    },
    corruptPublications: () => {
      corruptPublish = true;
    },
  };
}

test('a verified set publishes to next, promotes every existing version to latest and repeats without writes', async (t) => {
  const { directory, packages } = await archives(t);
  const remote = registry(packages);
  await publishRelease({ dir: directory, tag: 'next' }, remote.io);
  assert.deepEqual(
    remote.commands.map((args) => args[0]),
    ['publish', 'publish'],
  );
  for (const record of packages)
    assert.equal(remote.state.get(record.name).tags.next, record.version);

  remote.commands.length = 0;
  remote.reads.length = 0;
  await publishRelease({ dir: directory, tag: 'latest' }, remote.io);
  assert.deepEqual(
    remote.commands,
    packages.map(({ name, version }) => ['dist-tag', 'add', `${name}@${version}`, 'latest']),
  );
  for (const record of packages) {
    assert.deepEqual(remote.state.get(record.name).tags, {
      next: record.version,
      latest: record.version,
    });
    assert.equal(remote.reads.filter((read) => read.name === record.name && read.tags).length, 2);
  }
  assert.match(remote.messages.at(-1), /confirmed all 2 packages with npm tag latest/);

  remote.commands.length = 0;
  remote.reads.length = 0;
  await publishRelease({ dir: directory, tag: 'latest' }, remote.io);
  assert.deepEqual(remote.commands, []);
  assert.equal(remote.reads.filter((read) => read.tags).length, packages.length * 2);
});

test('dry-run neither publishes missing versions nor promotes existing versions', async (t) => {
  const { directory, packages } = await archives(t);
  const remote = registry(packages);
  remote.seed(packages[0]);
  const before = structuredClone([...remote.state]);
  await publishRelease({ dir: directory, tag: 'latest', 'dry-run': true }, remote.io);
  assert.deepEqual([...remote.state], before);
  assert.equal(remote.commands.length, 1);
  assert.equal(remote.commands[0][0], 'publish');
  assert(remote.commands[0].includes('--dry-run'));
  assert.match(remote.messages.at(-1), /^Prepared 1 new packages; would confirm all 2/);

  remote.seed(packages[1]);
  remote.commands.length = 0;
  const complete = structuredClone([...remote.state]);
  await publishRelease({ dir: directory, tag: 'latest', 'dry-run': true }, remote.io);
  assert.deepEqual([...remote.state], complete);
  assert.deepEqual(remote.commands, []);
});

test('a conflict anywhere in the set stops before publishing or changing any tag', async (t) => {
  const { directory, packages } = await archives(t);
  const remote = registry(packages);
  remote.seed(packages[1]);
  remote.state.get(packages[1].name).versions[packages[1].version] = 'sha512-other-release';
  const before = structuredClone([...remote.state]);
  await assert.rejects(
    publishRelease({ dir: directory, tag: 'latest' }, remote.io),
    /already contains different bytes/,
  );
  assert.deepEqual(remote.commands, []);
  assert.deepEqual([...remote.state], before);
});

test('an acknowledged but unconfirmed tag fails; a retry repairs the remaining package', async (t) => {
  const { directory, packages } = await archives(t);
  const remote = registry(packages);
  remote.seed(packages[0], { latest: packages[0].version });
  remote.seed(packages[1], { next: packages[1].version, latest: '1.2.2' });
  remote.blockTags(true);
  await assert.rejects(
    publishRelease({ dir: directory, tag: 'latest' }, remote.io),
    /@release-fixture\/ui: registry has not confirmed npm tag latest -> 1\.2\.3/,
  );
  assert.equal(remote.commands.length, 1);
  assert.deepEqual(remote.waits, [2000, 2000, 2000, 2000]);
  assert(!remote.messages.some((message) => message.startsWith('Published')));
  remote.blockTags(false);
  remote.commands.length = 0;
  await publishRelease({ dir: directory, tag: 'latest' }, remote.io);
  assert.equal(remote.commands.length, 1);
  for (const record of packages)
    assert.equal(remote.state.get(record.name).tags.latest, record.version);
});

test('a newly published archive must be confirmed before promotion proceeds', async (t) => {
  const { directory, packages } = await archives(t);
  const remote = registry(packages);
  remote.seed(packages[0]);
  remote.corruptPublications();
  await assert.rejects(
    publishRelease({ dir: directory, tag: 'latest' }, remote.io),
    /registry has not confirmed the verified archive/,
  );
  assert.equal(remote.state.get(packages[0].name).tags.latest, undefined);
  assert(!remote.commands.some((args) => args[0] === 'dist-tag'));
  assert(!remote.messages.some((message) => message.startsWith('Published')));
});

test('the supported npm branches enforce OIDC dist-tag capability before registry access', async (t) => {
  const { directory, packages } = await archives(t);
  for (const version of ['11.20.9', '12.1.9', '11.21.0-beta.1']) {
    const remote = registry(packages, { version });
    await assert.rejects(
      publishRelease({ dir: directory, tag: 'latest', 'dry-run': true }, remote.io),
      /dist-tags needs npm/,
    );
    assert.deepEqual(remote.reads, []);
    assert.deepEqual(remote.commands, []);
  }
  for (const version of ['11.21.0', '11.21.3', '12.2.0']) {
    const remote = registry(packages, { version });
    await publishRelease({ dir: directory, tag: 'next', 'dry-run': true }, remote.io);
    assert.equal(remote.commands.length, packages.length);
  }
});

test('qualification still binds the exact archive set before any external I/O', async (t) => {
  const { directory, packages } = await archives(t);
  const verified = JSON.parse(await readFile(join(directory, 'verified.json'), 'utf8'));
  verified.releaseIntegrity = 'sha512-unqualified';
  await writeFile(join(directory, 'verified.json'), JSON.stringify(verified));
  const remote = registry(packages);
  await assert.rejects(
    publishRelease({ dir: directory, tag: 'latest' }, remote.io),
    /Run release:verify for this archive set/,
  );
  assert.deepEqual(remote.commands, []);
  assert.deepEqual(remote.reads, []);
});
