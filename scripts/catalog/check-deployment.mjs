import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';

const [origin, revision] = process.argv.slice(2);
assert(origin && /^[0-9a-f]{40}$/.test(revision ?? ''), 'Usage: check-deployment.mjs URL GIT_SHA');
const base = new URL(origin);
assert(['http:', 'https:'].includes(base.protocol), 'Expected an HTTP(S) URL');

async function read(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 200, `${path}: expected HTTP 200`);
  return response;
}

// The same check accepts a just-started local container and the public route.
let version;
for (let attempt = 0; attempt < 20; attempt++) {
  try {
    version = await (await read('/version.json')).json();
    break;
  } catch (error) {
    if (attempt === 19) throw error;
    await setTimeout(500);
  }
}
assert.equal(version.revision, revision, 'The route is serving a different source revision');

const assets = new Set();
for (const path of ['/', '/components.html']) {
  const response = await read(path);
  assert.match(response.headers.get('content-type') ?? '', /text\/html/);
  assert.equal(response.headers.get('cache-control'), 'no-cache');
  const html = await response.text();
  assert(html.includes('<html'), `${path}: missing HTML document`);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = new URL(match[1], new URL(path, base));
    if (url.origin === base.origin && url.pathname.startsWith('/assets/')) assets.add(url.href);
  }
}
assert(assets.size > 0, 'The catalog has no built assets');
for (const url of assets) {
  const response = await read(url);
  assert.match(response.headers.get('cache-control') ?? '', /immutable/);
  assert.doesNotMatch(response.headers.get('content-type') ?? '', /text\/html/);
  assert((await response.arrayBuffer()).byteLength > 0, `Empty asset: ${url}`);
}
for (const path of [
  '/missing-catalog-file',
  '/assets/missing-catalog-file.js',
  '/_fixtures/proof.html',
]) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 404, `${path}: expected HTTP 404`);
  assert.equal(response.headers.get('cache-control'), 'no-store', `${path}: do not cache errors`);
}
console.info(
  `Catalog ${revision}: pages, ${assets.size} assets and source identity verified at ${base.origin}`,
);
