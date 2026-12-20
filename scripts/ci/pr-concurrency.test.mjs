import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { load } from 'js-yaml';

const workflow = load(
  readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8'),
);
const workers = ['quality', 'e2e', 'security', 'native'];

test('PR checks stay independent when an older attempt joins after the current one', () => {
  const event = (event_name, run_id, run_attempt, ref, number = 0) => ({
    workflow: workflow.name,
    event_name,
    run_id,
    run_attempt,
    ref,
    event: { pull_request: { number } },
  });
  const pr = (run, attempt = 1) => event('pull_request', run, attempt, 'refs/pull/8/merge', 8);
  const render = (value, github) =>
    String(value)
      .replace(/\$\{\{(.*?)\}\}/g, (_, expression) =>
        runInNewContext(
          expression,
          {
            github,
            format: (pattern, ...args) =>
              pattern.replace(/\{(\d+)\}/g, (_, place) => args[Number(place)]),
          },
          { timeout: 100 },
        ),
      )
      .toLowerCase();
  const workflows = new URL('../../.github/workflows/', import.meta.url);
  const scopes = readdirSync(workflows)
    .filter((file) => /\.ya?ml$/.test(file))
    .map((file) => load(readFileSync(new URL(file, workflows), 'utf8')))
    .filter((scope) => scope.on && 'pull_request' in scope.on && scope.concurrency);
  const path = new URL(`../../${workflow.jobs.native.uses}`, import.meta.url);
  const called = load(readFileSync(path, 'utf8'));
  assert('workflow_call' in called.on);
  assert(!('pull_request' in called.on || 'merge_group' in called.on));
  scopes.push({ ...called, on: workflow.on });
  const policies = scopes
    .flatMap((scope) => [scope, ...Object.values(scope.jobs)])
    .map((owner) => owner.concurrency)
    .filter(Boolean);
  for (const order of [
    [pr(1), pr(2), pr(1, 2)],
    [pr(2), pr(1, 2), pr(1)],
  ]) {
    const busy = new Set();
    for (const run of order) {
      for (const key of new Set(policies.map((policy) => render(policy.group, run)))) {
        assert(!busy.has(key), key);
        busy.add(key);
      }
    }
  }
  const queued = (run) => event('merge_group', run, 1, 'refs/heads/gh-readonly-queue/main/pr-8');
  for (const { on, concurrency } of scopes) {
    if (!('merge_group' in on)) continue;
    assert.equal(render(concurrency.group, queued(1)), render(concurrency.group, queued(2)));
    assert.equal(render(concurrency['cancel-in-progress'], queued(1)), 'true');
  }
});

test('Checks follow their inputs, including earlier changes in the merge queue', (t) => {
  const step = workflow.jobs.security.steps.find((item) => item.id === 'native');
  const cwd = mkdtempSync(join(tmpdir(), 'labui-queue-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const gitEnv = { PATH: process.env.PATH, HOME: cwd, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args) => execFileSync('git', args, { cwd, env: gitEnv, encoding: 'utf8' }).trim();
  const commitStaged = (message) => {
    git('-c', 'user.name=CI', '-c', 'user.email=ci@example.invalid', 'commit', '-qm', message);
    return git('rev-parse', 'HEAD');
  };
  const commit = (path, contents = path) => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), contents);
    git('add', path);
    return commitStaged(path);
  };
  git('init', '-q');
  const base = commit('README.md');
  const first = commit('native/compose/Button.kt');
  const app = commit('apps/docs/guide.md');
  const head = commit('docs/reference/guide.md');
  const scope = (baseSha, event = {}) => {
    const env = {
      ...gitEnv,
      GITHUB_EVENT_NAME: 'merge_group',
      GITHUB_SHA: head,
      GITHUB_OUTPUT: '.git/scope',
      BASE: baseSha,
      GROUP_HEAD: head,
      GITHUB_STEP_SUMMARY: '.git/summary',
      ...event,
    };
    const output = join(cwd, env.GITHUB_OUTPUT);
    writeFileSync(output, '');
    execFileSync(step.shell, ['-e', '-c', step.run], { cwd, env });
    return readFileSync(output, 'utf8').trim();
  };
  assert.equal(scope(base), 'scope=required');
  assert.equal(scope(first), 'scope=unchanged');
  assert.equal(scope(''), 'scope=required');
  assert.equal(scope(first, { GROUP_HEAD: first }), 'scope=required');
  const pr = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'main', DEFAULT_BRANCH: 'main' };
  assert.equal(scope('', pr), 'scope=queue');
  assert.equal(scope('', { ...pr, GITHUB_BASE_REF: 'other' }), 'scope=required');

  // Run the real browser entry point, stopping at toolchain setup before any install.
  const runner = join(cwd, '.github/scripts/browser-check.sh');
  mkdirSync(dirname(runner), { recursive: true });
  writeFileSync(
    runner,
    readFileSync(new URL('../../.github/scripts/browser-check.sh', import.meta.url)),
  );
  const bin = join(cwd, '.git');
  writeFileSync(join(bin, 'corepack'), '#!/bin/sh\nexit 42\n', { mode: 0o755 });
  writeFileSync(join(bin, 'node'), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
  const iconJob = load(
    readFileSync(new URL('../../.github/workflows/icons-consumer.yml', import.meta.url), 'utf8'),
  ).jobs.packed;
  const iconsStep = iconJob.steps.find(({ id }) => id === 'browser');
  const iconsBase = (baseSha) => {
    const field = iconsStep.env?.E2E_BASE ?? '';
    const context = { github: { event: { merge_group: { base_sha: baseSha } } } };
    return field.startsWith('$' + '{{') && field.endsWith('}}')
      ? runInNewContext(field.slice(3, -2), context, { timeout: 100 })
      : field;
  };
  const browser = (baseSha, sha = head, mode = 'web', event = 'merge_group') =>
    spawnSync('bash', [runner, ...(mode === 'icons' ? ['--icons-consumer', cwd] : [])], {
      cwd,
      env: {
        ...gitEnv,
        PATH: `${bin}:${gitEnv.PATH}`,
        GITHUB_ACTIONS: 'true',
        GITHUB_SHA: sha,
        GITHUB_EVENT_NAME: event,
        E2E_SMOKE: mode === 'web' ? '1' : '0',
        E2E_BASE: mode === 'icons' ? iconsBase(baseSha) : baseSha,
        RUNNER_TEMP: bin,
      },
    }).status;
  assert.equal(browser(app), 0); // Only repository Markdown changed.
  assert.equal(browser(first), 42); // Markdown inside the web application is not exempt.
  assert.equal(browser(base), 42); // Includes the preceding queue member.
  assert.equal(browser(head), 42); // A self-comparison is not evidence of a prose-only change.
  assert.equal(browser(app, first), 42); // Unverified checkout takes the full path.

  const icons = (baseSha, sha = head, event = 'merge_group') =>
    browser(baseSha, sha, 'icons', event);
  assert.equal(icons(app), 0); // The installed check has the same prose-only boundary.
  assert.equal(icons(first), 42);
  assert.equal(icons(base), 42);
  assert.equal(icons(head), 42);
  assert.equal(icons(''), 42); // Unknown merge-group base must keep the proof.
  assert.equal(icons(app, first), 42);
  assert.equal(icons(app, head, 'pull_request'), 42); // Explicit PR requests are not suppressed.

  const nativeWorkflow = commit('.github/workflows/native-compose.yml');
  assert.equal(browser(head, nativeWorkflow, 'web', 'pull_request'), 0);
  assert.equal(browser(head, nativeWorkflow), 0);
  assert.equal(icons(head, nativeWorkflow), 42);
  assert.equal(browser(head, nativeWorkflow, 'full', 'workflow_dispatch'), 42);
  assert.equal(
    scope(head, { GITHUB_SHA: nativeWorkflow, GROUP_HEAD: nativeWorkflow }),
    'scope=required',
  );

  const webContract = commit('apps/docs/tests/machine-contract.mjs');
  assert.equal(browser(head, webContract), 42); // Compose plus a Web input in the merge group.
  const dependency = commit('pnpm-lock.yaml');
  assert.equal(browser(head, dependency), 42);
  assert.equal(browser(webContract, dependency), 42);

  const iosDirectory = 'native/compose/consumer/iosApp/Tests/Fixtures';
  const fixture = `${iosDirectory}/settings.json`;
  const renamedFixture = `${iosDirectory}/settings-reset.json`;
  const iosOnly = (previous, current) => {
    assert.equal(browser(previous, current), 0);
    assert.equal(scope(previous, { GITHUB_SHA: current, GROUP_HEAD: current }), 'scope=required');
  };
  const iosAdded = commit(fixture);
  iosOnly(dependency, iosAdded);
  assert.equal(browser(dependency, iosAdded, 'web', 'pull_request'), 0);
  assert.equal(browser(dependency, iosAdded, 'full', 'workflow_dispatch'), 42);
  assert.equal(icons(dependency, iosAdded), 42);
  const unrelated = git(
    '-c',
    'user.name=CI',
    '-c',
    'user.email=ci@example.invalid',
    'commit-tree',
    `${dependency}^{tree}`,
    '-m',
    'Unrelated history with identical inputs',
  );
  assert.equal(browser(unrelated, iosAdded), 42);

  git('mv', fixture, renamedFixture);
  const iosRenamed = commitStaged('Rename iOS fixture');
  iosOnly(iosAdded, iosRenamed);
  git('rm', renamedFixture);
  iosOnly(iosRenamed, commitStaged('Delete iOS fixture'));

  for (const other of [
    'apps/docs/src/template/render-page.ts',
    'docs/README.md',
    '.github/workflows/native-compose.yml',
    '.github/workflows/native-release.yml',
  ]) {
    git('checkout', '-q', '--detach', iosAdded);
    assert.equal(browser(dependency, commit(other, 'Changed outside the iOS target')), 42);
  }

  git('checkout', '-q', '--detach', webContract);
  mkdirSync(join(cwd, iosDirectory), { recursive: true });
  git('mv', 'apps/docs/tests/machine-contract.mjs', `${iosDirectory}/moved.mjs`);
  assert.equal(browser(webContract, commitStaged('Move a Web input into iOS tests')), 42);
});

test('CI stops with the workflow and rejects incomplete prerequisite results', () => {
  const gate = workflow.jobs.ci;
  assert.equal(gate.name, 'CI');
  assert.equal(gate.if, '${{ !cancelled() }}');
  assert.equal(gate.concurrency, undefined);
  assert.deepEqual(new Set(gate.needs), new Set(workers));
  const step = gate.steps.find((item) => item.env?.NEEDS_RESULTS);
  assert.equal(step.env.NEEDS_RESULTS, "${{ join(needs.*.result, ',') }}");
  for (const [event, scope, expected] of [
    ['merge_group', 'required', 'success'],
    ['merge_group', 'unchanged', 'skipped'],
    ['merge_group', 'queue', 'skipped'],
    ['pull_request', 'queue', 'skipped'],
  ]) {
    const wanted = (name) => (name === 'native' ? expected : 'success');
    for (const worker of workers) {
      for (const status of ['success', 'cancelled', 'skipped', 'failure']) {
        const result = (name) => (name === worker ? status : wanted(name));
        const run = spawnSync(step.shell, ['-c', step.run], {
          env: {
            ...process.env,
            GITHUB_EVENT_NAME: event,
            NATIVE_SCOPE: scope,
            NATIVE_RESULT: result('native'),
            NEEDS_RESULTS: gate.needs.map(result).join(','),
          },
        });
        assert.equal(run.error, undefined);
        assert.equal(
          run.status === 0,
          !(event === 'merge_group' && scope === 'queue') && status === wanted(worker),
          `${event}/${scope}/${worker}/${status}`,
        );
      }
    }
  }
});
