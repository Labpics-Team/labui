import { readFileSync, readdirSync } from 'node:fs';
import { basename } from 'node:path';
import { type Page, expect, test } from '@playwright/test';

// These tests serve the production output. An obsolete HTML/entry graph points
// at absent files; the next document response serves the current build. No
// synthetic error events or development-server module semantics are involved.
const dist = new URL('../dist/', import.meta.url);
let html: string;
let entry: string;
let helper: string;
let stylesheet: string;
let entrySource: string;
let doc: string;

test.beforeAll(() => {
  // Collection (--list, clean checkout) precedes the production webServer build.
  html = readFileSync(new URL('components.html', dist), 'utf8');
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+)"/)?.[1];
  const helperPath = html.match(/href="([^"]*preload-helper-[^"]+\.js)"/)?.[1];
  const cssPath = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/)?.[1];
  if (!entryPath || !helperPath || !cssPath)
    throw new Error('Missing production catalog resources');
  entry = entryPath;
  helper = helperPath;
  stylesheet = cssPath;
  entrySource = readFileSync(new URL(entry, dist), 'utf8');
  const docPath = entrySource.match(/["'](?:\.\/)?(switch\.doc-[^"']+\.js)["']/)?.[1];
  if (!docPath) throw new Error('Missing production lazy documentation import');
  doc = docPath;
});

const address = '/components.html?component=switch&source=a%2Fb&filter=one&filter=two#states';
const obsoleteEntry = 'components-obsolete.js';
const missing = {
  entry: obsoleteEntry,
  dependency: 'preload-helper-obsolete.js',
  modulepreload: 'preload-hint-obsolete.js',
  css: 'components-obsolete.css',
  lazy: 'switch.doc-obsolete.js',
};

async function serveSkew(
  page: Page,
  kind: keyof typeof missing,
  options: { permanent?: boolean; holdFailure?: Promise<void>; extraModule?: boolean } = {},
) {
  let documents = 0;
  let current = false;
  let staleHtml = html.replaceAll(basename(entry), obsoleteEntry);
  let staleEntry = entrySource;
  if (kind === 'dependency') {
    staleHtml = staleHtml.replaceAll(basename(helper), missing.dependency);
    staleEntry = staleEntry.replaceAll(basename(helper), missing.dependency);
  } else if (kind === 'modulepreload') {
    staleHtml = staleHtml.replaceAll(basename(helper), missing.modulepreload);
  } else if (kind === 'css') {
    staleHtml = staleHtml.replaceAll(basename(stylesheet), missing.css);
  } else if (kind === 'lazy') {
    staleEntry = staleEntry.replaceAll(doc, missing.lazy);
  }
  if (options.extraModule) {
    staleHtml = staleHtml.replace(
      '</head>',
      '<script type="module" src="./assets/held-module.js"></script></head>',
    );
  }
  await page.route('**/components.html*', async (route) => {
    documents++;
    if (current || (!options.permanent && documents > 1)) return route.continue();
    await route.fulfill({
      contentType: 'text/html',
      headers: { 'Cache-Control': 'no-store' },
      body: staleHtml,
    });
  });
  await page.route('**/assets/*', async (route) => {
    const name = basename(new URL(route.request().url()).pathname);
    if (name === missing[kind]) {
      await options.holdFailure;
      await route.fulfill({ status: 404, headers: { 'Cache-Control': 'no-store' }, body: '' });
    } else if (name === obsoleteEntry) {
      await route.fulfill({ contentType: 'text/javascript', body: staleEntry });
    } else await route.continue();
  });
  return {
    get documents() {
      return documents;
    },
    useCurrent() {
      current = true;
    },
  };
}

async function useRecoveredToggle(page: Page) {
  await expect(page.locator('#doc-title')).toContainText('lab-switch');
  const toggle = page.locator('.live-stage').getByRole('switch', { name: 'Уведомления' });
  await expect(toggle).toBeChecked();
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await expect(page.locator('#document-recovery')).toBeHidden();
  await expect(page).toHaveURL(address);
}

test('one early inline recovery is present in every public production document', () => {
  const recovery = readFileSync(
    new URL('../src/template/document-recovery.html', import.meta.url),
    'utf8',
  ).match(/<script\b[^>]*>[\s\S]*?<\/script>/i)?.[0];
  if (!recovery) throw new Error('Missing inline script in the recovery template');
  for (const name of readdirSync(dist).filter((name) => name.endsWith('.html'))) {
    const document = readFileSync(new URL(name, dist), 'utf8');
    const start = document.indexOf(recovery);
    expect(start, `${name}: missing or changed inline recovery`).not.toBe(-1);
    expect(start, `${name}: recovery must run first`).toBe(document.search(/<(?:script|link)\b/i));
    expect(document.indexOf(recovery, start + 1), `${name} installs recovery twice`).toBe(-1);
    // The complete declaration must occur within the first 1024 bytes.
    expect(Buffer.from(document).subarray(0, 1024).toString('utf8'), name).toMatch(
      /<meta\b[^>]*\bcharset\s*=\s*["']utf-8["'][^>]*>/i,
    );
  }
  const fixtures = new URL('_fixtures/', dist);
  for (const name of readdirSync(fixtures).filter((name) => name.endsWith('.html'))) {
    const fixture = readFileSync(new URL(name, fixtures), 'utf8');
    expect(fixture.includes(recovery), `${name} must not recover automatically`).toBe(false);
  }
});

for (const kind of ['entry', 'dependency', 'modulepreload', 'css'] as const) {
  test(`${kind} 404 refreshes once and the selected component responds`, async ({ page }) => {
    const skew = await serveSkew(page, kind);
    await page.goto(address, { waitUntil: 'commit' });
    await useRecoveredToggle(page);
    expect(skew.documents).toBe(2);
  });
}

test('a delayed old lazy chunk recovers after deployment through real Vite loading', async ({
  page,
}) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const skew = await serveSkew(page, 'lazy', { holdFailure: held });
  const requested = page.waitForRequest(`**/${missing.lazy}`);
  await page.goto(address, { waitUntil: 'commit' });
  await requested;
  await expect(page.getByRole('status')).toContainText('Загрузка');
  skew.useCurrent();
  release();
  await useRecoveredToggle(page);
  expect(skew.documents).toBe(2);
});

test('A persistent 404 allows a manual retry without CSS and returns to the same component', async ({
  page,
}) => {
  const skew = await serveSkew(page, 'entry', { permanent: true });
  await page.route('**/*.css', (route) => route.fulfill({ status: 404, body: '' }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(address, { waitUntil: 'commit' });
  const retry = page.getByRole('button', { name: 'Повторить загрузку' });
  await expect(retry).toBeVisible();
  await page.waitForLoadState('load');
  expect(skew.documents).toBe(2);
  await page.screenshot({ path: test.info().outputPath('recovery-mobile.png') });
  await retry.focus();
  await expect(retry).toBeFocused();
  await Promise.all([
    page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
    page.keyboard.press('Enter'),
  ]);
  await expect(retry).toBeVisible();
  await page.waitForLoadState('load');
  expect(skew.documents).toBe(3);
  await expect(page).toHaveURL(address);
  skew.useCurrent();
  await page.unroute('**/*.css');
  await retry.click();
  await useRecoveredToggle(page);
  expect(skew.documents).toBe(4);
});

test('manual retry works while an unrelated module still blocks DOMContentLoaded', async ({
  page,
}) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const skew = await serveSkew(page, 'entry', { permanent: true, extraModule: true });
  await page.route('**/held-module.js', async (route) => {
    await held;
    await route.fulfill({ contentType: 'text/javascript', body: '' }).catch(() => {});
  });
  try {
    await page.goto(address, { waitUntil: 'commit' });
    const retry = page.getByRole('button', { name: 'Повторить загрузку' });
    await expect(retry).toBeVisible();
    expect(skew.documents).toBe(2);
    expect(await page.evaluate(() => document.readyState)).toBe('interactive');
    skew.useCurrent();
    // WebKit can pause animation frames while the module is pending. Hit-test the button directly.
    const box = await retry.boundingBox();
    if (!box) throw new Error('Retry button has no layout box');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await useRecoveredToggle(page);
    expect(skew.documents).toBe(3);
  } finally {
    release();
  }
});

test('entry runtime exceptions remain observable and do not reload', async ({ page }) => {
  const skew = await serveSkew(page, 'entry');
  await page.route(`**/${obsoleteEntry}`, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `throw new TypeError('Failed to fetch dynamically imported module: runtime example');\n${entrySource}`,
    }),
  );
  const error = page.waitForEvent('pageerror');
  await page.goto(address, { waitUntil: 'commit' });
  expect((await error).message).toContain('runtime example');
  await page.waitForLoadState('load');
  expect(skew.documents).toBe(1);
  await expect(page.locator('#document-recovery')).toBeHidden();
});

test('Vite evaluation TypeError with a network-like message does not authorize reload', async ({
  page,
}) => {
  const skew = await serveSkew(page, 'lazy');
  let preloadErrors = 0;
  await page.exposeFunction('recordPreloadError', () => preloadErrors++);
  await page.addInitScript(() => {
    window.addEventListener('vite:preloadError', () => {
      void (window as unknown as { recordPreloadError(): Promise<void> }).recordPreloadError();
    });
  });
  await page.route(`**/${missing.lazy}`, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: "throw new TypeError('Failed to fetch dynamically imported module: runtime example');",
    }),
  );
  await page.goto(address, { waitUntil: 'commit' });
  await expect(page.locator('#document-recovery')).toBeVisible();
  await expect.poll(() => preloadErrors).toBe(1);
  expect(skew.documents).toBe(1);
  expect(await page.evaluate(() => history.state)).toBeNull();
  // The component's own error action must also perform a document request,
  // rather than navigating to the same fragment and leaving the error intact.
  skew.useCurrent();
  await page.getByRole('button', { name: 'Повторить', exact: true }).click();
  await useRecoveredToggle(page);
  expect(skew.documents).toBe(2);
  expect(preloadErrors).toBe(1);
});

test('storage denial keeps the URL and other history state through a bounded retry', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (history.state === null) history.replaceState({ foreign: { scroll: 37 } }, '');
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new DOMException('Storage denied', 'SecurityError');
      },
    });
  });
  const skew = await serveSkew(page, 'entry');
  await page.goto(address, { waitUntil: 'commit' });
  await useRecoveredToggle(page);
  expect(skew.documents).toBe(2);
  expect(await page.evaluate(() => history.state)).toMatchObject({ foreign: { scroll: 37 } });
});

for (const mode of ['throws', 'readback', 'primitive'] as const) {
  test(`unavailable history persistence (${mode}) offers only a manual retry`, async ({ page }) => {
    await page.addInitScript((failure) => {
      if (failure === 'primitive') history.replaceState('foreign-state', '');
      else
        history.replaceState = () => {
          if (failure === 'throws') throw new DOMException('History denied', 'SecurityError');
        };
    }, mode);
    const skew = await serveSkew(page, 'entry', { permanent: true });
    await page.goto(address, { waitUntil: 'commit' });
    await expect(page.getByRole('button', { name: 'Повторить загрузку' })).toBeVisible();
    await page.waitForLoadState('load');
    expect(skew.documents).toBe(1);
    if (mode === 'primitive')
      expect(await page.evaluate(() => history.state)).toBe('foreign-state');
  });
}
