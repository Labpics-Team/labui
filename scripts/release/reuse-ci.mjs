import assert from 'node:assert/strict';
import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { publicPackages } from '../packages/workspace.mjs';
import { loadVerifiedRelease } from './artifacts.mjs';

const shaPattern = /^[a-f0-9]{40}$/u;
const positive = (value) => Number.isSafeInteger(value) && value > 0;
const success = (row) => row.status === 'completed' && row.conclusion === 'success';

async function selectCiAttempt(read, sha, repositoryId, requiredJobs) {
  if (!shaPattern.test(sha) || !positive(repositoryId)) return null;
  const runs = await read('actions/workflows/ci.yml/runs', {
    head_sha: sha,
    event: 'merge_group',
    per_page: 30,
  });
  const matches = runs.workflow_runs.filter(
    (run) =>
      run.head_sha === sha &&
      run.path === '.github/workflows/ci.yml' &&
      run.event === 'merge_group' &&
      run.head_branch.startsWith('gh-readonly-queue/main/') &&
      run.repository.id === repositoryId &&
      run.head_repository.id === repositoryId,
  );
  if (runs.total_count !== runs.workflow_runs.length || matches.length !== 1) return null;
  const [run] = matches;
  if (!success(run) || !positive(run.id) || !positive(run.run_attempt)) return null;

  const attempt = await read(`actions/runs/${run.id}/attempts/${run.run_attempt}/jobs`, {
    per_page: 50,
  });
  if (attempt.total_count !== attempt.jobs.length) return null;
  for (const name of ['CI', ...requiredJobs]) {
    const jobs = attempt.jobs.filter((job) => job.name === name);
    if (jobs.length !== 1) return null;
    const [job] = jobs;
    if (
      !success(job) ||
      job.run_id !== run.id ||
      job.run_attempt !== run.run_attempt ||
      job.head_sha !== sha
    )
      return null;
  }

  return { run, jobs: attempt.jobs };
}

export async function selectArchive(read, sha, repositoryId) {
  const ci = await selectCiAttempt(read, sha, repositoryId, [
    'Public API and package installation',
  ]);
  if (!ci) return null;
  const { run } = ci;
  const name = `web-sdk-${sha}-attempt-${run.run_attempt}`;
  const result = await read(`actions/runs/${run.id}/artifacts`, { name });
  if (result.total_count !== 1 || result.artifacts.length !== 1) return null;
  const [artifact] = result.artifacts;
  const owner = artifact.workflow_run;
  if (
    artifact.name !== name ||
    artifact.expired !== false ||
    !positive(artifact.id) ||
    !/^sha256:[a-f0-9]{64}$/u.test(artifact.digest ?? '') ||
    owner.id !== run.id ||
    owner.head_sha !== sha ||
    owner.repository_id !== repositoryId ||
    owner.head_repository_id !== repositoryId
  )
    return null;
  return { run: run.id, artifact: artifact.id };
}

export async function selectDesktopSourceCheck(read, sha, repositoryId) {
  const name = 'native / Desktop interaction (macos-15)';
  const ci = await selectCiAttempt(read, sha, repositoryId, [name]);
  if (!ci) return null;
  const { run, jobs } = ci;
  const refs = run.referenced_workflows?.filter(
    (ref) =>
      ref.path === `${run.repository.full_name}/.github/workflows/native-compose.yml@${sha}` &&
      ref.sha === sha &&
      ref.ref === `refs/heads/${run.head_branch}`,
  );
  if (refs?.length !== 1) return null;
  const job = jobs.find((entry) => entry.name === name);
  const steps = job.steps?.filter((step) => step.name === 'Compile and verify component behavior');
  if (!job.labels?.includes('macos-15') || steps?.length !== 1 || !success(steps[0])) return null;
  return { run: run.id, attempt: run.run_attempt };
}

export async function checkArchive(directory, source) {
  assert(shaPattern.test(source), 'Expected the release source revision');
  const release = await loadVerifiedRelease(directory);
  assert.equal(release.source.revision, source, 'Archive source must match the workflow revision');
  assert.equal(release.source.dirty, false, 'Use archives built from a committed source tree');
  const coordinates = (entries) => entries.map(({ name, version }) => `${name}@${version}`).sort();
  assert.deepEqual(
    coordinates(release.packages),
    coordinates((await publicPackages()).map(({ manifest }) => manifest)),
    'The archive must contain the current public SDK package set',
  );
}

async function main() {
  const { GITHUB_REPOSITORY, GITHUB_REPOSITORY_ID, GITHUB_SHA, GITHUB_OUTPUT, GH_TOKEN } =
    process.env;
  const [directory] = process.argv.slice(2);
  const desktop = directory === '--desktop-source';
  if (directory && !desktop) {
    await checkArchive(directory, GITHUB_SHA);
    return;
  }
  if (!/^[\w.-]+\/[\w.-]+$/u.test(GITHUB_REPOSITORY ?? '') || !GH_TOKEN) return;
  const signal = AbortSignal.timeout(10_000);
  const read = async (endpoint, query) => {
    const url = new URL(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${endpoint}`);
    url.search = new URLSearchParams(query);
    const response = await fetch(url, {
      signal,
      redirect: 'error',
      headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json' },
    });
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);
    return response.json();
  };
  let result;
  try {
    const select = desktop ? selectDesktopSourceCheck : selectArchive;
    result = await select(read, GITHUB_SHA, Number(GITHUB_REPOSITORY_ID));
  } catch {
    // Missing Actions access or incomplete metadata keeps the ordinary checks.
    console.info('Verified CI result unavailable; the release will run the local checks.');
  }
  if (!result) return;
  if (desktop) {
    console.info(`Desktop source tests passed in CI run ${result.run}, attempt ${result.attempt}.`);
    await appendFile(GITHUB_OUTPUT, `run=${result.run}\n`);
  } else {
    await appendFile(GITHUB_OUTPUT, `run=${result.run}\nartifact=${result.artifact}\n`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
