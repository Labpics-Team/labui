import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectArchive } from './reuse-ci.mjs';

const sha = 'a'.repeat(40);
const repositoryId = 1266781991;
const repo = { id: repositoryId };
const id = 42;
const success = { status: 'completed', conclusion: 'success' };
const digest = `sha256:${'b'.repeat(64)}`;

function fixture() {
  const run = {
    ...success,
    id,
    run_attempt: 2,
    path: '.github/workflows/ci.yml',
    event: 'merge_group',
    head_branch: 'gh-readonly-queue/main/pr-9-previous',
    head_sha: sha,
    repository: repo,
    head_repository: repo,
  };
  return {
    run,
    jobs: ['CI', 'Public API and package installation'].map((name) => ({
      ...success,
      name,
      head_sha: sha,
      run_id: id,
      run_attempt: run.run_attempt,
    })),
    artifact: {
      id: 63,
      name: `web-sdk-${sha}-attempt-2`,
      expired: false,
      digest,
      workflow_run: {
        id,
        head_sha: sha,
        repository_id: repositoryId,
        head_repository_id: repositoryId,
      },
    },
  };
}

function get({ run, jobs, artifact }, reads) {
  return async (url, query) => {
    reads.push(url);
    if (url === 'actions/workflows/ci.yml/runs') {
      assert.equal(query.head_sha, sha);
      assert.equal(query.event, 'merge_group');
      return { total_count: 1, workflow_runs: [run] };
    }
    if (url === `actions/runs/${id}/attempts/${run.run_attempt}/jobs`) {
      return { total_count: jobs.length, jobs };
    }
    if (url === `actions/runs/${id}/artifacts`) {
      assert.equal(query.name, `web-sdk-${sha}-attempt-${run.run_attempt}`);
      return { total_count: artifact ? 1 : 0, artifacts: artifact ? [artifact] : [] };
    }
    assert.fail(`Unrecognized lookup ${url}`);
  };
}

test('reuses the archive qualified for this exact queue revision and attempt', async () => {
  const reads = [];
  assert.deepEqual(await selectArchive(get(fixture(), reads), sha, repositoryId), {
    run: id,
    artifact: 63,
  });
  assert.equal(reads.length, 3);
});

test('wrong revision, failed attempt, missing and stale archive leave the normal release path', async () => {
  for (const change of [
    (f) => {
      f.run.head_sha = 'd'.repeat(40);
    },
    (f) => {
      f.run.head_branch = 'gh-readonly-queue/another/pr-9-previous';
    },
    (f) => {
      f.run.conclusion = 'failure';
    },
    (f) => {
      f.jobs[0].conclusion = 'skipped';
    },
    (f) => {
      f.jobs[1].run_attempt = 1;
    },
    (f) => {
      f.artifact = null;
    },
    (f) => {
      f.artifact.expired = true;
    },
    (f) => {
      f.artifact.digest = null;
    },
    (f) => {
      f.artifact.name = `web-sdk-${sha}-attempt-1`;
    },
    (f) => {
      f.artifact.workflow_run.id++;
    },
    (f) => {
      f.artifact.workflow_run.head_repository_id++;
    },
    (f) => {
      f.artifact.workflow_run.head_sha = 'c'.repeat(40);
    },
  ]) {
    const data = fixture();
    change(data);
    assert.equal(await selectArchive(get(data, []), sha, repositoryId), null);
  }
});
