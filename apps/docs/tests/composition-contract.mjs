import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(`${root}/apps/docs/package.json`);
const viteRequire = createRequire(require.resolve('vite/package.json'));
const { build } = await import(pathToFileURL(viteRequire.resolve('esbuild')).href);
const { chromium, webkit, expect } = require('@playwright/test');
const built = await build({
  stdin: {
    resolveDir: `${root}/apps/docs`,
    loader: 'jsx',
    contents: `
import '@labpics/ui-core/button';import '@labpics/ui-core/input';import '@labpics/ui-core/alert';import '@labpics/ui-core/timeline';import '@labpics/ui-core/chat-bubble';
window.events=[];
window.mount=(markup)=>{document.querySelector('#mount').innerHTML=markup;window.events=[];};
window.ready=true;`,
  },
  tsconfig: `${root}/tsconfig.base.json`,
  bundle: true,
  ignoreAnnotations: true,
  jsx: 'automatic',
  plugins: [
    {
      name: 'css',
      setup(build) {
        build.onResolve({ filter: /\.css$/ }, (args) => ({ path: args.path, namespace: 'empty' }));
        build.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: '', loader: 'js' }));
      },
    },
  ],
  write: false,
  format: 'esm',
  logLevel: 'silent',
});
const server = createServer((req, res) =>
  req.url === '/client.js'
    ? res.setHeader('Content-Type', 'text/javascript').end(built.outputFiles[0].text)
    : res.end(
        '<!doctype html><div id="mount"></div><script type="module" src="/client.js"></script>',
      ),
);
await new Promise((done) => server.listen(0, '127.0.0.1', done));
try {
  for (const [engine, kind] of Object.entries({ chromium, webkit })) {
    if (process.env.LAB_TEST_ENGINE && process.env.LAB_TEST_ENGINE !== engine) continue;
    const browser = await kind.launch({ headless: true });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const checks = [];
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}`);
      await page.waitForFunction(() => window.ready);
      const formMarkup =
        '<form id="form"><fieldset id="fieldset"><lab-input label="Имя" name="person" required></lab-input><lab-button html-type="submit" name="action" value="save">Сохранить</lab-button><lab-button html-type="reset">Сбросить</lab-button></fieldset></form>';
      async function mountForm() {
        await page.evaluate((markup) => {
          window.mount(markup);
          document.querySelector('form').addEventListener('submit', (event) => {
            event.preventDefault();
            window.events.push([...new FormData(event.target, event.submitter)]);
          });
        }, formMarkup);
        await expect(page.getByRole('button', { name: 'Сохранить' })).toBeVisible();
      }
      await mountForm();
      await page.getByRole('button', { name: 'Сохранить' }).click();
      assert.deepEqual(await page.evaluate(() => window.events), []);
      await page.getByRole('textbox', { name: 'Имя' }).fill('Даня');
      await page.getByRole('button', { name: 'Сохранить' }).click();
      await expect
        .poll(() => page.evaluate(() => window.events))
        .toEqual([
          [
            ['person', 'Даня'],
            ['action', 'save'],
          ],
        ]);
      checks.push('button validation and submitter');
      await mountForm();
      await page.getByRole('textbox', { name: 'Имя' }).fill('Даня');
      await page.getByRole('textbox', { name: 'Имя' }).press('Enter');
      await expect.poll(() => page.evaluate(() => window.events.length)).toBe(1);
      checks.push('implicit Enter submits LabButton');
      await mountForm();
      await page.getByRole('textbox', { name: 'Имя' }).fill('Даня');
      await page.evaluate(() =>
        document.querySelector('form').addEventListener('click', (event) => event.preventDefault()),
      );
      await page.getByRole('button', { name: 'Сохранить' }).click();
      await page.waitForTimeout(25);
      assert.equal(await page.evaluate(() => window.events.length), 0);
      checks.push('click cancellation');
      await mountForm();
      await page.getByRole('textbox', { name: 'Имя' }).fill('Даня');
      await page.getByRole('button', { name: 'Сбросить' }).click();
      await expect(page.getByRole('textbox', { name: 'Имя' })).toHaveValue('');
      checks.push('reset');
      await mountForm();
      await page.evaluate(() => {
        document.querySelector('fieldset').disabled = true;
      });
      await expect(page.getByRole('button', { name: 'Сохранить' })).toBeDisabled();
      checks.push('fieldset disables button');
      await page.evaluate(() => {
        window.mount(
          '<form id="external"></form><lab-button form="external" html-type="submit" name="send" value="yes">Внешняя</lab-button>',
        );
        document.querySelector('form').addEventListener('submit', (e) => {
          e.preventDefault();
          window.events.push([...new FormData(e.target, e.submitter)]);
        });
      });
      await page.getByRole('button', { name: 'Внешняя' }).press('Space');
      await expect.poll(() => page.evaluate(() => window.events)).toEqual([[['send', 'yes']]]);
      checks.push('external form and keyboard');
      await page.evaluate(() => {
        window.mount(
          '<lab-alert heading="Готово" description="Сохранено" dismissible></lab-alert>',
        );
        document.querySelector('lab-alert').open = true;
        document
          .querySelector('lab-alert')
          .addEventListener('lab-open-change', (e) => window.events.push(e.detail));
      });
      await page.getByRole('button', { name: 'Закрыть уведомление' }).click();
      await expect(page.getByRole('status')).toBeVisible();
      assert.deepEqual(await page.evaluate(() => window.events), [{ open: false }]);
      await page.evaluate(() => {
        document.querySelector('lab-alert').open = null;
      });
      await page.getByRole('button', { name: 'Закрыть уведомление' }).click();
      await expect(page.getByRole('status')).toBeHidden();
      checks.push('alert controlled rejection and local dismiss');
      await page.evaluate(() => {
        window.mount('<lab-alert heading="Сохранено"></lab-alert>');
      });
      await expect(page.getByRole('status')).toBeVisible();
      await page.evaluate(async () => {
        const alert = document.querySelector('lab-alert');
        alert.defaultOpen = false;
        await alert.updateComplete;
      });
      await expect(page.getByRole('status')).toBeVisible();
      await page.evaluate(() => {
        document.querySelector('lab-alert').open = false;
      });
      await expect(page.getByRole('status')).toBeHidden();
      checks.push('alert defaultOpen initializes once');
      await page.evaluate(() => {
        window.mount('<lab-timeline></lab-timeline>');
        document.querySelector('lab-timeline').items = [
          { key: 'a', title: 'Принято', status: 'complete' },
          { key: 'b', title: 'В работе', status: 'current' },
          { key: 'c', title: 'Готово' },
        ];
      });
      await expect(page.getByRole('listitem')).toHaveCount(3);
      await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
      checks.push('timeline ordered current step');
      await page.evaluate(() =>
        window.mount('<lab-chat-bubble text="Сообщение"></lab-chat-bubble>'),
      );
      await expect(page.getByRole('article')).toBeVisible();
      assert.equal(
        await page.locator('.lab-chat-footer').evaluate((e) => e.getBoundingClientRect().height),
        0,
      );
      await page.evaluate(() => {
        const child = document.createElement('span');
        child.slot = 'status';
        child.textContent = 'Вчера';
        document.querySelector('lab-chat-bubble').append(child);
      });
      await expect(page.getByText('Вчера')).toBeVisible();
      checks.push('chat empty footer and dynamic slot');
      assert.deepEqual(errors, []);
      process.stdout.write(`${JSON.stringify({ engine, passed: checks }, null, 2)}\n`);
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
