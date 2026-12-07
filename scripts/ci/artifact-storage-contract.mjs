import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import yaml from 'js-yaml';

const directory = new URL('../../.github/workflows/', import.meta.url);
const usesStorage = /actions\/(?:upload-artifact|upload-pages-artifact)@|@actions\/artifact/iu;
const validate = (text) => assert.doesNotMatch(text, usesStorage);
const browserJobs = (text) =>
  text
    .split(/^ {2}(?=[\w-]+:\s*(?:#.*)?$)/mu)
    .filter((job) => /run: bash \.github\/scripts\/browser-check\.sh/u.test(job));

test('browser jobs keep diagnostic output local', () => {
  for (const name of readdirSync(directory)) {
    if (!/\.ya?ml$/u.test(name)) continue;
    for (const job of browserJobs(readFileSync(new URL(name, directory), 'utf8'))) validate(job);
  }
});

test('native packages can be handed to consumers without changing browser diagnostics', () => {
  const native = '  native:\n    steps:\n      - uses: actions/upload-artifact@v4\n';
  const browser = '  browser:\n    steps:\n      - run: bash .github/scripts/browser-check.sh\n';
  const jobs = browserJobs(`jobs:\n${native}${browser}`);
  assert.equal(jobs.length, 1);
  jobs.forEach(validate);
  assert.throws(() =>
    browserJobs(`jobs:\n${browser}      - uses: actions/upload-artifact@v4\n`).forEach(validate),
  );
});

test('the browser check remains mandatory without archive storage', () => {
  for (const name of ['ci.yml', 'e2e-full.yml']) {
    const text = readFileSync(new URL(name, directory), 'utf8');
    assert.match(text, /run: bash \.github\/scripts\/browser-check\.sh/u);
  }
});

test('ordinary diagnostic uploads cannot return', () => {
  for (const action of ['upload-artifact', 'upload-pages-artifact']) {
    assert.throws(() => validate(`steps:\n  - uses: actions/${action}@v4\n`));
  }
  assert.throws(() => validate("const client = require('@actions/artifact');"));
  validate('steps:\n  - run: pnpm test:e2e\n');
});

// Keep the effective five-day ceiling when the organization extends check retention.
const uploadAction = /^actions\/(?:upload-artifact|upload-pages-artifact)@/iu;
const verifyRetention = (source, name) => {
  const workflow = yaml.load(source);
  for (const [jobName, job] of Object.entries(workflow?.jobs ?? {})) {
    for (const step of job.steps ?? []) {
      if (!uploadAction.test(step.uses ?? '')) continue;
      const location = [name, jobName, step.name ?? step.uses].join(': ');
      assert.match(
        String(step.with?.['retention-days']),
        /^[1-5]$/u,
        `${location} must declare 1–5 artifact retention days`,
      );
    }
  }
};

test('artifact uploads retain their current storage ceiling independently of check retention', () => {
  for (const name of readdirSync(directory)) {
    if (!/\.ya?ml$/u.test(name)) continue;
    verifyRetention(readFileSync(new URL(name, directory), 'utf8'), name);
  }
});

test('artifact retention rejects inherited, unbounded and dynamic values', () => {
  for (const action of ['upload-artifact', 'upload-pages-artifact']) {
    const prefix = `jobs:\n  build:\n    steps:\n      - uses: actions/${action}@v4\n`;
    const withRetention = (value) => `${prefix}        with:\n          retention-days: ${value}\n`;
    assert.throws(() => verifyRetention(prefix, 'fixture'));
    for (const value of ['0', '6', '90', 'null', 'true', '"${{ inputs.retention }}"']) {
      assert.throws(() => verifyRetention(withRetention(value), 'fixture'));
    }
    for (const value of ['1', '5', '"5"']) {
      verifyRetention(withRetention(value), 'fixture');
    }
    verifyRetention(`${prefix.replace('actions/', 'other/')}        with: {}\n`, 'fixture');
  }
});
