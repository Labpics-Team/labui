import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect, webkit } from '@playwright/test';
import { archiveName, packArchives } from '../../../scripts/release/artifacts.mjs';
import {
  externalFieldValue,
  normalizedExternalFieldValue,
  normalizedServerFieldValue,
} from './fixtures/framework-ssr/field-values.mjs';
import { checkClientMount } from './framework-client-mount.mjs';
import { runPnpm, writePackedConsumerProject } from './packed-consumer-project.mjs';

async function checkProfile(browser, origin) {
  const page = await browser.newPage();
  const saved = [];
  const addressError = 'That address is already in use.';
  try {
    await page.route('**/save-profile', async (route) => {
      const fields = Object.fromEntries(new URLSearchParams(route.request().postData()));
      saved.push(fields);
      if (fields.address === 'taken@example.test') {
        await route.fulfill({ status: 422, json: { address: addressError } });
      } else {
        await route.fulfill({ status: 200 });
      }
    });
    await page.goto(`${origin}/profile/`);
    await page.waitForFunction(() => typeof window.hydrateProfile === 'function');
    const email = page.getByRole('textbox', { name: 'Email' });
    const notes = page.getByRole('textbox', { name: 'About you' });
    const save = page.getByRole('button', { name: 'Save profile' });
    const description = 'I make illustrations.';
    await notes.fill(description);
    await email.fill('taken@example.test');
    await page.evaluate(() => window.hydrateProfile());
    await expect(email).toBeFocused();
    await save.click();
    await expect
      .poll(() => saved)
      .toEqual([{ address: 'taken@example.test', notes: description, action: 'save' }]);
    await expect(page.getByRole('alert')).toHaveText(addressError);
    await expect(email).toBeFocused();
    await expect(notes).toHaveValue(description);

    await email.fill('available@example.test');
    await save.click();
    await expect(page.getByRole('status')).toHaveText('Profile saved');
    await expect(page.getByRole('alert')).toHaveCount(0);
    assert.deepEqual(saved, [
      { address: 'taken@example.test', notes: description, action: 'save' },
      { address: 'available@example.test', notes: description, action: 'save' },
    ]);
    await page.locator('form[action="/save-profile"]').evaluate((form) => form.reset());
    await expect(email).toHaveValue('previous@example.test');
    await expect(notes).toHaveValue('Previous description');
  } finally {
    await page.close();
  }
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const output = join(root, 'test-results/framework-ssr-packed');
const consumer = await mkdtemp(join(tmpdir(), 'labui-framework-ssr-'));
const records = [];
const clientMount = [];
const archives = [];
let server;
try {
  await mkdir(output, { recursive: true });
  await mkdir(join(consumer, 'packs'));
  const dependencies = {
    vite: '6.4.4',
    lit: '3.3.3',
    '@lit-labs/ssr-client': '1.1.8',
    esbuild: '0.25.12',
    typescript: '5.8.3',
  };
  const overrides = {};
  // Package manifests are the delivery inventory. A new SDK package with public
  // exports joins this installed consumer without another hand-maintained list.
  const inventory = [];
  for (const folder of await readdir(join(root, 'packages'), { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const location = join(root, 'packages', folder.name);
    const pkg = JSON.parse(await readFile(join(location, 'package.json'), 'utf8'));
    if (!pkg.exports) continue;
    inventory.push(pkg);
  }
  // Match the native Svelte checker to the adapter's own tested toolchain.
  const svelteAdapter = inventory.find((pkg) => pkg.name === '@labpics/ui-svelte');
  const svelteCheck = svelteAdapter?.devDependencies?.['svelte-check'];
  assert(svelteCheck, '@labpics/ui-svelte: a tested svelte-check version is required');
  dependencies['svelte-check'] = svelteCheck;
  const workspaceNames = new Set(inventory.map((pkg) => pkg.name));
  packArchives(inventory, join(consumer, 'packs'));
  for (const pkg of inventory) {
    // Qualify each framework on the versions its package itself develops against.
    for (const peer of Object.keys(pkg.peerDependencies ?? {})) {
      // The public umbrella's optional renderers are installed from these same archives.
      if (workspaceNames.has(peer)) continue;
      const version = pkg.devDependencies?.[peer];
      assert(version, `${pkg.name}: a tested version is required for peer ${peer}`);
      assert(
        !dependencies[peer] || dependencies[peer] === version,
        `${pkg.name}: conflicting tested versions for peer ${peer}`,
      );
      dependencies[peer] = version;
      const types = `@types/${peer}`;
      if (pkg.devDependencies?.[types]) dependencies[types] = pkg.devDependencies[types];
    }
    const archive = archiveName(pkg);
    dependencies[pkg.name] = overrides[pkg.name] = `file:./packs/${archive}`;
    archives.push({
      name: pkg.name,
      sha256: createHash('sha256')
        .update(await readFile(join(consumer, 'packs', archive)))
        .digest('hex'),
    });
  }
  await writePackedConsumerProject(consumer, {
    name: 'framework-ssr-consumer',
    dependencies,
    overrides,
  });
  console.info('Installing packed native framework adapters');
  runPnpm(
    ['install', '--ignore-scripts', '--config.auto-install-peers=false', '--prefer-offline'],
    consumer,
  );
  await cp(join(root, 'apps/docs/tests/fixtures/framework-ssr'), consumer, { recursive: true });
  await writeFile(
    join(consumer, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        strict: true,
        skipLibCheck: false,
        noEmit: true,
        types: [],
      },
      include: ['types.cts', 'types.mts'],
    }),
  );
  runPnpm(['exec', 'tsc'], consumer);
  // Native .svelte components need Svelte's language service. Plain NodeNext tsc
  // checks their JS /ssr entry above; no ambient *.svelte shim may erase props.
  await writeFile(
    join(consumer, 'tsconfig.svelte.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        strict: true,
        skipLibCheck: false,
        noEmit: true,
        types: [],
      },
      include: ['Types.svelte'],
    }),
  );
  runPnpm(['exec', 'svelte-check', '--tsconfig', 'tsconfig.svelte.json'], consumer);
  execFileSync(process.execPath, ['--conditions=development', 'build-consumer.mjs'], {
    cwd: consumer,
    stdio: 'inherit',
  });
  // React's hidden native select participates in form submission before hydration.
  const reactSelectForms = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
      import {createElement as h} from 'react';
      import {renderToString} from 'react-dom/server';
      import {Select} from '@labpics/ui-react/select';
      const europe={value:'eu',label:'Europe'}, noPreference={value:'',label:'No preference'};
      for(const [id, props] of Object.entries({
        required:{required:true},
        optional:{},
        missing:{required:true,value:['retired']},
        selected:{required:true,defaultValue:['eu']},
        empty:{required:true,value:['']},
      })) {
        const items=id==='empty'?[noPreference,europe]:[europe,noPreference];
        console.log(renderToString(h('form',{id},h(Select,{label:'Region',name:'region',items,...props}),
          h('button',{type:'submit'},'Save'))));
      }
    `,
    ],
    { cwd: consumer, encoding: 'utf8' },
  );
  await writeFile(
    join(consumer, 'web/react-select.html'),
    `<!doctype html><meta charset="utf-8">${reactSelectForms}`,
  );
  server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }
    const path = resolve(
      consumer,
      'web',
      `.${url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname}`,
    );
    if (!path.startsWith(`${join(consumer, 'web')}${sep}`)) {
      response.writeHead(403).end();
      return;
    }
    try {
      response.setHeader(
        'content-type',
        path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html',
      );
      response.end(await readFile(path));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  for (const [browserName, type] of Object.entries({ chromium, webkit })) {
    const browser = await type.launch({ headless: true });
    try {
      const select = await browser.newPage();
      await select.goto(`http://127.0.0.1:${server.address().port}/react-select.html`);
      const submitted = await select.locator('form').evaluateAll((forms) =>
        Object.fromEntries(
          forms.map((form) => {
            let data = null;
            form.addEventListener('submit', (event) => {
              event.preventDefault();
              data = Array.from(new FormData(form));
            });
            form.requestSubmit();
            return [form.id, data];
          }),
        ),
      );
      assert.deepEqual(submitted, {
        required: null,
        optional: [],
        missing: null,
        selected: [['region', 'eu']],
        empty: [['region', '']],
      });
      await select.close();
      for (const framework of ['vue', 'solid', 'svelte']) {
        console.info(`Checking ${framework} client mount -> ${browserName}`);
        clientMount.push(
          await checkClientMount(
            browser,
            framework,
            browserName,
            `http://127.0.0.1:${server.address().port}`,
            output,
          ),
        );
        console.info(`Checking ${framework} SSR -> ${browserName} hydration`);
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(String(error)));
        page.on('console', (message) => {
          if (
            message.type() === 'error' ||
            (/hydration|mismatch/i.test(message.text()) && message.type() === 'warning')
          )
            errors.push(message.text());
        });
        await page.goto(`http://127.0.0.1:${server.address().port}/${framework}/`);
        await page.waitForFunction(() => typeof window.hydrate === 'function');
        const before = await page.evaluate(() => {
          const host = document.querySelector('#tabs');
          const shadow = host.shadowRoot;
          window.before = {
            host,
            hosts: [...document.querySelectorAll('*')].filter((x) =>
              x.localName.startsWith('lab-'),
            ),
            trigger: shadow.querySelector('[role="tab"]'),
            panel: shadow.querySelector('[role="tabpanel"]'),
            editor: document.querySelector('#editor'),
            save: document.querySelector('#save'),
            footer: document.querySelector('#footer'),
            field: document.querySelector('#field').shadowRoot.querySelector('textarea'),
          };
          return {
            defined: !!customElements.get('lab-tabs'),
            hosts: document.querySelectorAll('#tabs').length,
            labels: [...shadow.querySelectorAll('[role="tab"]')].map((x) => x.textContent.trim()),
            height: window.before.trigger.getBoundingClientRect().height,
            background: getComputedStyle(shadow.querySelector('[role="tablist"]')).backgroundColor,
            styles: shadow.querySelectorAll('style').length,
            selected: window.before.trigger.getAttribute('aria-selected'),
            field: window.before.field.value,
          };
        });
        assert.equal(before.defined, false);
        assert.deepEqual(before.labels, ['Draft', 'History']);
        assert.equal(before.hosts, 1);
        assert.equal(before.selected, 'true');
        assert(before.height > 20);
        assert(!['transparent', 'rgba(0, 0, 0, 0)'].includes(before.background));
        assert(before.styles > 0);
        assert.equal(before.field, normalizedServerFieldValue);
        assert.equal(await page.getByRole('tablist', { name: 'Files' }).count(), 1);
        assert.equal(await page.locator('#tabs').getAttribute('label'), null);
        assert.equal((await page.locator('#tabs').getAttribute('class')).trim(), 'my-tabs active');
        await page.locator('#editor').fill('Typed before hydration & retained');
        await page.locator('#field textarea').fill('My uncommitted draft');
        await page.evaluate(() => {
          window.before.editor.setSelectionRange(6, 12);
          window.before.field.setSelectionRange(3, 10);
        });
        const groupChip = page.getByRole('button', { name: 'Remove Design', exact: true });
        if (framework === 'solid') {
          await groupChip.evaluate((node) => {
            window.before.groupChip = node;
          });
        }
        await page.evaluate(() => window.hydrate());
        const after = await page.evaluate(() => {
          const host = document.querySelector('#tabs');
          const hosts = [...document.querySelectorAll('*')].filter((x) =>
            x.localName.startsWith('lab-'),
          );
          return {
            hosts: document.querySelectorAll('#tabs').length,
            allHosts:
              hosts.length === window.before.hosts.length &&
              hosts.every((node, index) => node === window.before.hosts[index]),
            host: host === window.before.host,
            editor: document.querySelector('#editor') === window.before.editor,
            save: document.querySelector('#save') === window.before.save,
            footer: document.querySelector('#footer') === window.before.footer,
            trigger: host.shadowRoot.querySelector('[role="tab"]') === window.before.trigger,
            panel: host.shadowRoot.querySelector('[role="tabpanel"]') === window.before.panel,
            field:
              document.querySelector('#field').shadowRoot.querySelector('textarea') ===
              window.before.field,
            text: window.before.editor.value,
            selection: [window.before.editor.selectionStart, window.before.editor.selectionEnd],
            fieldText: window.before.field.value,
            fieldSelection: [window.before.field.selectionStart, window.before.field.selectionEnd],
            tabs: host.shadowRoot.querySelectorAll('[role="tab"]').length,
            collapsible: document.querySelector('#accordion').collapsible,
            nullValue: document.querySelector('#null-tabs').value,
            arrow: document.querySelector('#tooltip').arrow,
            defaultArrow: document.querySelector('#default-tooltip').arrow,
          };
        });
        for (const key of [
          'host',
          'allHosts',
          'editor',
          'save',
          'footer',
          'trigger',
          'panel',
          'field',
        ])
          assert.equal(after[key], true, `${framework}/${browserName}: same ${key}`);
        assert.equal(after.hosts, 1);
        assert.equal(after.tabs, 2);
        assert.equal(after.text, 'Typed before hydration & retained');
        assert.deepEqual(after.selection, [6, 12]);
        if (framework === 'solid') {
          assert(await page.locator('#field textarea').evaluate((node) => node.matches(':focus')));
          assert(await groupChip.evaluate((node) => node === window.before.groupChip));
        }
        assert.equal(after.fieldText, 'My uncommitted draft');
        assert.deepEqual(after.fieldSelection, [3, 10]);
        assert.equal(after.collapsible, false);
        assert.equal(after.nullValue, null);
        assert.equal(after.arrow, false);
        assert.equal(after.defaultArrow, true);
        await page.locator('#save').click();
        assert.equal(await page.locator('#clicks').textContent(), '1');
        await page.locator('#rename').click();
        await page.waitForFunction(
          () =>
            document
              .querySelector('#tabs')
              .shadowRoot.querySelector('[role="tab"]')
              .textContent.trim() === 'Renamed',
        );
        assert.equal(await page.locator('#caption').textContent(), 'Renamed');
        await page.locator('#tabs').getByRole('tab', { name: 'History' }).click();
        await page.waitForFunction(() => document.querySelector('#events').textContent === '1');
        await page.locator('#tabs').getByRole('tab', { name: 'Renamed' }).click();
        await page.waitForFunction(() => document.querySelector('#events').textContent === '2');
        assert.equal(
          await page.locator('#editor').inputValue(),
          'Typed before hydration & retained',
        );
        assert.equal(await page.locator('#field textarea').inputValue(), 'My uncommitted draft');
        await page.locator('#lock-field').click();
        await page.waitForFunction(
          () => document.querySelector('#field').shadowRoot.querySelector('textarea').readOnly,
        );
        assert.equal(await page.locator('#field textarea').inputValue(), 'My uncommitted draft');
        // The caller now changes CRLF/CR to LF. The new value equals the existing
        // parsed attribute, but this is a real controlled update after adoption.
        await page.locator('#normalize-field').click();
        await page.waitForFunction(
          (value) =>
            document.querySelector('#field').shadowRoot.querySelector('textarea').value === value,
          normalizedServerFieldValue,
        );
        await page.locator('#set-field').click();
        await page.waitForFunction(
          (value) =>
            document.querySelector('#field').shadowRoot.querySelector('textarea').value === value,
          normalizedExternalFieldValue,
        );
        assert.equal(await page.locator('#field').getAttribute('value'), externalFieldValue);
        assert(
          await page.evaluate(
            () =>
              document.querySelector('#field').shadowRoot.querySelector('textarea') ===
              window.before.field,
          ),
        );
        if (framework === 'solid') {
          await page.getByRole('combobox', { name: 'Workgroups' }).press('ArrowDown');
          await page.getByRole('option', { name: 'Support', exact: true }).click();
          await page.keyboard.press('Escape');
          await page.getByRole('button', { name: 'Save groups' }).click();
          assert.deepEqual(
            await page.locator('#saved-groups').evaluate((node) => JSON.parse(node.textContent)),
            ['design', 'support'],
          );
        }
        assert.deepEqual(errors, []);
        records.push({
          framework,
          browser: browserName,
          before,
          after,
          events: 2,
          clicks: 1,
          fieldUpdates: {
            normalized: normalizedServerFieldValue,
            external: normalizedExternalFieldValue,
            attribute: externalFieldValue,
          },
          errors,
        });
        await page.screenshot({
          path: join(output, `${framework}-${browserName}.png`),
          fullPage: true,
        });
        await page.close();
      }
      console.info(`Checking form rejection and correction -> ${browserName}`);
      await checkProfile(browser, `http://127.0.0.1:${server.address().port}`);
    } finally {
      await browser.close();
    }
  }
  const qualification = JSON.parse(await readFile(join(consumer, 'qualification.json'), 'utf8'));
  qualification.types = {
    nodeNextEsm: true,
    nodeNextCjs: true,
    svelteSlots: true,
    skipLibCheck: false,
  };
  await writeFile(
    join(output, 'result.json'),
    `${JSON.stringify({ archives, qualification, clientMount, records }, null, 2)}\n`,
  );
  console.info('Installed client mounts, native SSR/hydration and profile recovery passed');
} finally {
  if (server) await new Promise((done) => server.close(done));
  assert(
    resolve(consumer).startsWith(`${resolve(tmpdir())}${sep}`) &&
      basename(consumer).startsWith('labui-framework-ssr-'),
  );
  await rm(consumer, { recursive: true, force: true });
}
