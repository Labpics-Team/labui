import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, webkit } from '@playwright/test';

const require = createRequire(import.meta.url);
const viteRequire = createRequire(require.resolve('vite/package.json'));
const { build } = await import(pathToFileURL(viteRequire.resolve('esbuild')).href);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const outdir = resolve(root, '.alert-dialog-probe');
const built = await build({
  stdin: {
    resolveDir: resolve(root, 'apps/docs'),
    loader: 'jsx',
    contents: `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {AlertDialog} from '@labpics/ui-react/alert-dialog';import {Button} from '@labpics/ui-react/button';
import '@labpics/ui-core/alert-dialog';
import '@labpics/fonts/fonts.css';import '@labpics/ui-colors/contract.css';import '@labpics/ui-tokens/tokens.css';
import '@labpics/ui-core/theme.css';import '@labpics/ui-shadow/shadow.css';
const copy={heading:'Are you absolutely sure?',description:'This action cannot be undone. This will permanently delete your account and remove your data from our servers.',confirmLabel:'Continue',cancelLabel:'Cancel'};
let root,host;window.requests=[];window.confirms=0;window.cancels=0;
function Fixture({initial}){
 const [props,setProps]=useState({...copy,...initial});window.patch=patch=>flushSync(()=>setProps(value=>({...value,...patch})));
 return <AlertDialog {...props} content={props.custom?<textarea aria-label="Retained draft"/>:undefined}
 onOpenChange={open=>window.requests.push(open)} onConfirm={()=>window.confirms++} onCancel={()=>window.cancels++}
 trigger={({props,ref})=><Button {...props} ref={ref}>Open alert</Button>}/>;
}
window.mount=(kind,initial={})=>{
 if(root){flushSync(()=>root.unmount());root=undefined;}const mount=document.getElementById('mount');mount.replaceChildren();
 window.requests=[];window.confirms=0;window.cancels=0;
 if(kind==='react'){root=createRoot(mount);flushSync(()=>root.render(<Fixture initial={initial}/>));}
 else {
  host=document.createElement('lab-alert-dialog');Object.assign(host,copy,initial);
  host.innerHTML='<lab-button slot="trigger">Open alert</lab-button>'+(initial.custom?'<textarea slot="content" aria-label="Retained draft"></textarea>':'');
  host.addEventListener('open-change',event=>window.requests.push(event.detail.open));
  host.addEventListener('confirm',()=>window.confirms++);host.addEventListener('cancel',()=>window.cancels++);
  window.patch=patch=>Object.assign(host,patch);mount.append(host);
 }
};window.ready=true;
`,
  },
  tsconfig: resolve(root, 'tsconfig.base.json'),
  bundle: true,
  ignoreAnnotations: true,
  jsx: 'automatic',
  plugins: [
    {
      name: 'generated-css-from-source',
      setup(build) {
        const generated = {
          '@labpics/ui-core/alert-dialog.css': [
            'packages/core/src/components/alert-dialog/styles.ts',
            'alertDialogCss',
          ],
          '@labpics/ui-core/control-geometry.css': [
            'packages/core/src/control-geometry.ts',
            'controlGeometryCss',
          ],
        };
        build.onResolve({ filter: /\.css$/ }, (args) =>
          generated[args.path] ? { path: args.path, namespace: 'generated-css' } : undefined,
        );
        build.onLoad({ filter: /.*/, namespace: 'generated-css' }, ({ path }) => {
          const [source, symbol] = generated[path];
          return {
            contents: `import {${symbol}} from ${JSON.stringify(resolve(root, source))};const style=document.createElement('style');style.textContent=${symbol};document.head.append(style);`,
            loader: 'js',
            resolveDir: root,
          };
        });
      },
    },
  ],
  loader: { '.woff2': 'file', '.webp': 'file', '.svg': 'file', '.png': 'file' },
  assetNames: 'assets/[name]-[hash]',
  outdir,
  entryNames: 'client',
  write: false,
  format: 'esm',
  logLevel: 'silent',
});
const assets = new Map(
  built.outputFiles.map((file) => [`/${relative(outdir, file.path)}`, file.contents]),
);
const mime = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
const server = createServer((request, response) => {
  const content = assets.get(request.url);
  if (content)
    response
      .setHeader('Content-Type', mime[extname(request.url)] ?? 'application/octet-stream')
      .end(content);
  else
    response
      .setHeader('Content-Type', 'text/html')
      .end(
        `<!doctype html><html class="lab-scope" data-theme="light" data-material="solid"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/client.css"><style>body{margin:0;font-family:var(--lab-font-family);background:var(--lab-bg-primary)}#mount{padding:24px}</style></head><body><div id="mount"></div><script type="module" src="/client.js"></script></body></html>`,
      );
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const results = [];
const evidence = process.env.LABUI_ALERT_EVIDENCE
  ? resolve(root, process.env.LABUI_ALERT_EVIDENCE)
  : undefined;
if (evidence) await mkdir(evidence, { recursive: true });
try {
  for (const engine of (process.env.LABUI_BROWSERS ?? 'chromium,webkit').split(',')) {
    const browser = await { chromium, webkit }[engine].launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}`);
      await page.waitForFunction(() => window.ready);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const kind of ['lit', 'react']) {
        await page.setViewportSize({ width: 1000, height: 800 });
        await page.evaluate((kind) => {
          document.documentElement.dataset.theme = 'light';
          window.mount(kind, { modal: false });
        }, kind);
        const trigger = page.getByRole('button', { name: 'Open alert', exact: true });
        const dialog = page.getByRole('alertdialog');
        const panel = page.locator('.lab-alert-dialog');
        const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
        const confirm = page.getByRole('button', { name: 'Continue', exact: true });
        await trigger.click();
        await expect(dialog).toBeVisible();
        await expect(dialog).toHaveAttribute('aria-modal', 'true');
        assert.equal(await dialog.evaluate((node) => node.matches(':modal')), true);
        await expect(cancel).toBeFocused();
        await page.evaluate(() => document.fonts.ready);
        await expect(async () => {
          const metrics = await panel.evaluate((node) => ({
            width: node.getBoundingClientRect().width,
            height: node.getBoundingClientRect().height,
            padding: getComputedStyle(node).padding,
            radius: getComputedStyle(node).borderRadius,
            stroke: node
              .querySelector('.lab-material__contour-stroke path')
              ?.getAttribute('stroke-width'),
            strokeClip: node
              .querySelector('.lab-material__contour-stroke path')
              ?.getAttribute('clip-path'),
            contours: node.querySelectorAll('.lab-material__contour').length,
          }));
          assert.equal(metrics.width, 480);
          assert.equal(metrics.height, 260);
          assert.equal(metrics.padding, '36px');
          assert.equal(metrics.radius, '24px');
          assert.equal(metrics.stroke, '1');
          assert.equal(metrics.strokeClip, null);
          assert.equal(metrics.contours, 1);
        }).toPass({ timeout: 5000 });
        for (const button of [confirm, cancel]) {
          const box = await button.boundingBox();
          assert.equal(box.width, 200);
          assert.equal(box.height, 48);
        }
        const title = await dialog.getByRole('heading').evaluate((node) => {
          const s = getComputedStyle(node);
          return [s.fontSize, s.lineHeight, s.fontWeight];
        });
        assert.deepEqual(title, ['20px', '20px', '600']);
        if (evidence)
          await page.screenshot({
            path: resolve(evidence, `alert-${kind}-${engine}-authored.png`),
          });
        results.push(
          `${engine}/${kind}: authored 480×260, 36px padding, 200×48 actions and Cancel focus`,
        );
        await confirm.click();
        assert.equal(await page.evaluate(() => window.confirms), 1);
        await expect(dialog).toBeVisible();
        await page.mouse.click(8, 8);
        await expect(dialog).toBeVisible();
        await cancel.click();
        await expect(dialog).not.toBeVisible();
        await expect(trigger).toBeFocused();
        assert.deepEqual(await page.evaluate(() => window.requests), [true, false]);
        await page.evaluate(() => window.patch({ defaultOpen: true }));
        await expect(dialog).not.toBeVisible();
        results.push(
          `${engine}/${kind}: confirmation intent, outside click retained, cancellation/focus, one-time defaultOpen`,
        );

        await page.evaluate((kind) => window.mount(kind, { open: true }), kind);
        await expect(dialog).toBeVisible();
        await cancel.click();
        await expect(dialog).toBeVisible();
        assert.equal(await page.evaluate(() => window.cancels), 1);
        await dialog.evaluate((node) => node.close());
        await expect(dialog).toHaveJSProperty('open', true);
        assert.equal(await page.evaluate(() => window.cancels), 2);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeVisible();
        assert.equal(await page.evaluate(() => window.cancels), 3);
        await page.evaluate(() => window.patch({ busy: true }));
        await expect(cancel).toBeDisabled();
        await expect(confirm).toBeDisabled();
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => window.cancels), 3);
        await expect(dialog).toBeVisible();
        await page.evaluate(() => window.patch({ open: false }));
        await expect(dialog).not.toBeVisible();
        results.push(
          `${engine}/${kind}: controlled rejection, native close, Escape, busy and accepted close`,
        );

        await page.setViewportSize({ width: 320, height: 480 });
        await page.evaluate((kind) => {
          document.documentElement.dataset.theme = 'dark';
          window.mount(kind, {
            defaultOpen: true,
            description: 'Long retained information. '.repeat(40),
          });
        }, kind);
        await expect(dialog).toBeVisible();
        const narrow = await panel.boundingBox();
        assert.ok(narrow.x >= 0 && narrow.x + narrow.width <= 320);
        const scroll = await panel.evaluate((node) => ({
          w: node.scrollWidth,
          cw: node.clientWidth,
          h: node.scrollHeight,
          ch: node.clientHeight,
        }));
        assert.equal(scroll.w, scroll.cw);
        assert.ok(scroll.h > scroll.ch);
        await cancel.scrollIntoViewIfNeeded();
        await expect(cancel).toBeInViewport();
        if (evidence)
          await page.screenshot({
            path: resolve(evidence, `alert-${kind}-${engine}-narrow-dark.png`),
          });
        await cancel.click();
        await expect(dialog).not.toBeVisible();
        results.push(`${engine}/${kind}: narrow dark content scrolls, actions remain reachable`);

        await page.setViewportSize({ width: 1000, height: 800 });
        await page.evaluate(
          (kind) => window.mount(kind, { defaultOpen: true, custom: true }),
          kind,
        );
        await expect(dialog).toBeVisible();
        const draft = page.getByRole('textbox', { name: 'Retained draft' });
        await draft.fill('Keep this draft');
        await page.evaluate(() => window.patch({ heading: 'Updated heading' }));
        await expect(draft).toHaveValue('Keep this draft');
        await page.keyboard.press('Escape');
        await expect(dialog).not.toBeVisible();
        results.push(`${engine}/${kind}: custom content survives live updates and Escape`);
      }
      assert.deepEqual(errors, [], `${engine} browser errors`);
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
process.stdout.write(`${JSON.stringify({ checks: results.length, results }, null, 2)}\n`);
