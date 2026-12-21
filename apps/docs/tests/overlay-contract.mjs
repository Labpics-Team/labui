import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, webkit } from '@playwright/test';

const require = createRequire(import.meta.url);
const viteRequire = createRequire(require.resolve('vite/package.json'));
const { build } = await import(pathToFileURL(viteRequire.resolve('esbuild')).href);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const styles = new Map();
const built = await build({
  stdin: {
    resolveDir: resolve(root, 'apps/docs'),
    loader: 'jsx',
    contents: `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {Dialog} from '@labpics/ui-react/dialog';
import {Popover} from '@labpics/ui-react/popover';
import {Tooltip} from '@labpics/ui-react/tooltip';
import {Button} from '@labpics/ui-react/button';
import {Slider} from '@labpics/ui-react/slider';
import {Select} from '@labpics/ui-react/select';
import {Combobox} from '@labpics/ui-react/combobox';
import {Sheet} from '@labpics/ui-react/sheet';
import {TagsInput} from '@labpics/ui-react/tags-input';

import '@labpics/ui-core/dialog';import '@labpics/ui-core/sheet';import '@labpics/ui-core/popover';import '@labpics/ui-core/tooltip';import '@labpics/ui-core/select';import '@labpics/ui-core/combobox';import '@labpics/ui-core/tags-input';
let root;window.requests=[];window.actions=[];
const onChange=(layer)=>open=>window.requests.push({layer,open});
const realTrigger=label=>({props,ref})=><Button {...props} ref={ref}>{label}</Button>;
const items=[{value:'a',label:'Alpha'},{value:'b',label:'Beta'}];
function Child({state}) {
 return <Popover heading="Child panel" closable arrow={false} defaultOpen={state.childDefaultOpen} open={state.childOpen}
   onOpenChange={onChange('child')} trigger={realTrigger('Child trigger')}
   content={<><button type="button" id="inner-action" onClick={()=>window.actions.push('inner')}>Inner action</button>
    <input id="draft" aria-label="Draft" defaultValue=""/>
    {state.extra&&<input id="extra" aria-label="Extra" defaultValue="Added"/>}
    <Tooltip content="Nested hint" openDelay={0} closeDelay={20} trigger={realTrigger('Hint trigger')}/>
   </>}/>;
}
const body=state=>state.tags?<form onSubmit={event=>{
 event.preventDefault();
 window.actions.push(Object.fromEntries(new FormData(event.currentTarget)));
}}>
 <label>Note<input name="note"/></label>
 {state.tags==='react'
  ? <TagsInput label="Project tags" name="tags" editable defaultValue={['design','release']}/>
  : <lab-tags-input label="Project tags" name="tags" editable="" default-value='["design","release"]'/>}
 <button type="submit">Save settings</button>
</form>:<div id="parent-body"><Child state={state}/><button type="button" id="parent-action">Parent action</button>
 <Select label="Choice" items={items} onValueChange={value=>window.actions.push({field:'select',value})}/>
 <Combobox label="Search" items={items} onValueChange={value=>window.actions.push({field:'combobox',value})}/>
 <form method="dialog"><button id="native-close" type="submit" value="done">Native close</button></form></div>;
function Fixture({initial}) {
 const [state,setState]=useState(initial);window.patch=patch=>flushSync(()=>setState(value=>({...value,...patch})));
 const Parent=state.sheet?Sheet:Dialog;
 const changeParent=open=>{
  onChange('parent')(open);
  if(state.acceptParentOpen)setState(value=>({...value,parentOpen:open}));
 };
 return <section id="theme" style={{'--lab-bg-secondary':state.background??'rgb(23, 45, 67)','--lab-label-primary':'rgb(240, 241, 242)',
 '--lab-bg-overlay-base':'rgba(0, 0, 0, 0.4)','--lab-bg-inverted':'rgb(89, 67, 45)','--lab-label-inverted-primary':'white',
 '--lab-stroke-hairline':'1px','--lab-border-soft':'transparent',fontFamily:'monospace'}}>
 <Parent heading="Parent panel" defaultOpen={true} open={state.parentOpen} onOpenChange={changeParent} onMotionError={error=>window.motionErrors.push(String(error))}
 trigger={realTrigger('Parent trigger')} content={body(state)}/></section>;
}
function MixedInitialFixture(){
 return <lab-dialog heading="Parent panel" open={true}>
  <div slot="content">{body({childDefaultOpen:true})}</div>
 </lab-dialog>;
}
function MixedFixture({initial}) {
 const [state,setState]=useState(initial);window.patch=patch=>flushSync(()=>setState(value=>({...value,...patch})));
 return body(state);
}
function SliderFixture(){
 const [state,setState]=useState({value:[]});window.patch=patch=>flushSync(()=>setState(value=>({...value,...patch})));
 return <form id="form"><fieldset id="fieldset"><Slider label="Amount" name="amount" defaultValue={[15]} {...state}
 onValueChange={value=>window.requests.push(value)}/></fieldset><button type="reset">Reset</button></form>;
}
window.mount=(kind,initial={})=>{
 if(root){flushSync(()=>root.unmount());root=undefined;}
 window.requests=[];window.actions=[];window.motionErrors=[];const mount=document.getElementById('mount');mount.replaceChildren();
 if(kind==='react'||kind==='sheet'){root=createRoot(mount);flushSync(()=>root.render(<Fixture initial={{...initial,sheet:kind==='sheet'}}/>));}
 else if(kind==='lit-sheet'){
  const host=document.createElement('lab-sheet');host.heading='Parent panel';host.closable=true;
  host.innerHTML='<button type="button" slot="trigger">Parent trigger</button><p slot="content">Delivery address</p>';
  mount.append(host);window.host=host;
 }
 else if(kind==='mixed-initial'){root=createRoot(mount);root.render(<MixedInitialFixture/>);}
 else if(kind==='slider'){root=createRoot(mount);flushSync(()=>root.render(<SliderFixture/>));}
 else {
  const host=document.createElement('lab-dialog');host.heading='Parent panel';host.defaultOpen=true;
  if(initial.parentOpen!==undefined)host.open=initial.parentOpen;
  host.style.cssText='--lab-bg-secondary:rgb(23,45,67);--lab-label-primary:rgb(240,241,242);--lab-bg-overlay-base:rgba(0,0,0,.4);--lab-bg-inverted:rgb(89,67,45);--lab-label-inverted-primary:white;--lab-stroke-hairline:1px;--lab-border-soft:transparent;font-family:monospace';
  host.innerHTML='<button type="button" slot="trigger">Parent trigger</button><div slot="content" id="react-child"></div>';
  host.addEventListener('open-change',e=>window.requests.push({layer:'parent',open:e.detail.open}));
  mount.append(host);window.host=host;root=createRoot(host.querySelector('#react-child'));
  flushSync(()=>root.render(<MixedFixture initial={initial}/>));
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
      name: 'actual-component-css',
      setup(build) {
        const generated = {
          '@labpics/ui-core/sheet.css': [
            'packages/core/src/components/sheet/styles.ts',
            'sheetCss',
          ],
          '@labpics/ui-core/control-geometry.css': [
            'packages/core/src/control-geometry.ts',
            'controlGeometryCss',
          ],
          '@labpics/ui-core/select.css': [
            'packages/core/src/components/select/styles.ts',
            'selectCss',
          ],
          '@labpics/ui-core/chip.css': ['packages/core/src/components/chip/styles.ts', 'chipCss'],
        };
        build.onResolve({ filter: /\.css$/ }, (args) => {
          if (generated[args.path]) return { path: args.path, namespace: 'source-component-css' };
          return {
            path: args.path.startsWith('.')
              ? resolve(args.resolveDir, args.path)
              : require.resolve(args.path, { paths: [args.resolveDir] }),
            namespace: 'actual-component-css',
          };
        });
        build.onLoad({ filter: /.*/, namespace: 'source-component-css' }, ({ path }) => {
          const [source, symbol] = generated[path];
          styles.set(resolve(root, source), '');
          return {
            contents: `import {${symbol}} from ${JSON.stringify(resolve(root, source))};const style=document.createElement("style");style.textContent=${symbol};document.head.append(style);`,
            loader: 'js',
            resolveDir: root,
          };
        });
        build.onLoad({ filter: /.*/, namespace: 'actual-component-css' }, async ({ path }) => {
          styles.set(path, await readFile(path, 'utf8'));
          return { contents: '', loader: 'js' };
        });
      },
    },
  ],
  write: false,
  format: 'esm',
  logLevel: 'silent',
});
// CJS per-component entries and independently built islands duplicate modules.
// A second bundle must still join the same document boundary as React and Lit.
const independentRuntime = await build({
  entryPoints: [resolve(root, 'packages/core/src/components/dialog/native.ts')],
  bundle: true,
  write: false,
  format: 'esm',
  logLevel: 'silent',
});
const server = createServer((request, response) => {
  if (request.url === '/client.js')
    response.setHeader('Content-Type', 'text/javascript').end(built.outputFiles[0].text);
  else if (request.url === '/independent-runtime.js')
    response
      .setHeader('Content-Type', 'text/javascript')
      .end(independentRuntime.outputFiles[0].text);
  else
    response.end(
      `<!doctype html><html><head><style>${[...styles.values()].join('\n')}</style></head><body><div id="mount"></div><button id="outside">Outside</button><script type="module" src="/client.js"></script></body></html>`,
    );
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const results = [];
try {
  const engines = process.env.LAB_TEST_ENGINE
    ? [process.env.LAB_TEST_ENGINE]
    : ['chromium', 'webkit'];
  for (const engine of engines) {
    const browser = await { chromium, webkit }[engine].launch({ headless: true });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}`);
      await page.waitForFunction(() => window.ready);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const kind of ['sheet', 'lit-sheet']) {
        await page.evaluate((kind) => {
          window.mount(kind, { parentOpen: false, acceptParentOpen: true });
          const form = document.createElement('form');
          form.id = 'delivery-form';
          form.innerHTML =
            '<label>Delivery note<input name="note"></label><button>Save note</button>';
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            window.actions.push(new FormData(form).get('note'));
          });
          document.body.append(form);
        }, kind);
        const note = page.getByRole('textbox', { name: 'Delivery note' });
        const panel = page.getByRole('dialog', { name: 'Parent panel', exact: true });
        const trigger = page.getByRole('button', { name: 'Parent trigger', exact: true });
        await note.fill('Call client');
        for (let char = 0; char < 6; char++) await page.keyboard.press('Shift+ArrowLeft');
        await page.evaluate((kind) => {
          if (kind === 'sheet') window.patch({ parentOpen: true });
          else window.host.open = true;
        }, kind);
        await expect(panel).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(note).toBeFocused();
        await page.keyboard.type('today');
        await page.getByRole('button', { name: 'Save note' }).click();
        assert.deepEqual(await page.evaluate(() => window.actions), ['Call today']);

        // An actual toolbar click can preserve the input's DOM focus.
        await note.focus();
        await trigger.evaluate((button) => {
          button.addEventListener('mousedown', (event) => event.preventDefault(), { once: true });
        });
        await trigger.click();
        await expect(panel).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(trigger).toBeFocused();
        await page.locator('#delivery-form').evaluate((form) => form.remove());
        results.push(`${engine} ${kind}: Sheet returns to the context that opened it`);
      }

      await page.evaluate(() => window.mount('mixed-initial'));
      const initialChild = page.getByRole('dialog', { name: 'Child panel', exact: true });
      await expect(initialChild).toBeVisible();
      await expect(page.locator('#inner-action')).toBeFocused();
      assert.deepEqual(await page.evaluate(() => window.requests), []);
      await page.locator('#inner-action').click();
      assert.deepEqual(await page.evaluate(() => window.actions), ['inner']);
      await page.locator('#parent-action').click();
      await expect(initialChild).toBeHidden();
      assert.deepEqual(await page.evaluate(() => window.requests), [
        { layer: 'child', open: false },
      ]);
      results.push(`${engine}: initially open React child waits for Lit dialog`);

      for (const kind of ['react', 'mixed']) {
        await page.evaluate(
          (kind) => window.mount(kind, { tags: kind === 'react' ? 'react' : 'lit' }),
          kind,
        );
        const panel = page.getByRole('dialog', { name: 'Parent panel', exact: true });
        const note = page.getByRole('textbox', { name: 'Note', exact: true });
        await note.fill('Keep this note');
        await page.getByText('design', { exact: true }).dblclick();
        const editor = page.getByRole('textbox', { name: /Editing tag design/ });
        await editor.fill('Discard this edit');
        await page.keyboard.press('Escape');
        await expect(panel).toBeVisible();
        await expect(editor).toBeHidden();
        await expect(
          page.getByRole('textbox', { name: 'Project tags', exact: true }),
        ).toBeFocused();
        await expect(note).toHaveValue('Keep this note');
        assert.deepEqual(await page.evaluate(() => window.requests), []);
        assert.deepEqual(await page.evaluate(() => window.actions), []);
        await page.getByRole('button', { name: 'Save settings', exact: true }).click();
        const submissions = await page.evaluate(() => window.actions);
        assert.equal(submissions.length, 1);
        assert.equal(submissions[0].note, 'Keep this note');
        assert.deepEqual(
          submissions[0].tags.split(',').map((tag) => tag.trim()),
          ['design', 'release'],
        );
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(
          page.getByRole('button', { name: 'Parent trigger', exact: true }),
        ).toBeFocused();
        assert.deepEqual(await page.evaluate(() => window.requests), [
          { layer: 'parent', open: false },
        ]);
        results.push(`${engine} ${kind}: Escape discards the tag edit before closing settings`);
      }

      for (const kind of ['react', 'mixed', 'sheet']) {
        await page.evaluate((kind) => window.mount(kind), kind);
        const parent = page.getByRole('dialog', { name: 'Parent panel', exact: true });
        await expect(parent).toBeVisible();
        await expect(parent).toHaveJSProperty('open', true);
        const childTrigger = page.getByRole('button', { name: 'Child trigger', exact: true });
        assert.deepEqual(
          await page.evaluate(() => window.motionErrors),
          [],
          `${kind} motion errors`,
        );
        await childTrigger.click();
        const child = page.getByRole('dialog', { name: 'Child panel', exact: true });
        await expect(child).toBeVisible();
        const action = page.locator('#inner-action');
        await action.click();
        assert.deepEqual(await page.evaluate(() => window.actions), ['inner']);
        await action.focus();
        await expect(action).toBeFocused();
        assert.equal(
          await child
            .locator('.lab-popover-content')
            .evaluate((node) => getComputedStyle(node).backgroundColor),
          'rgb(23, 45, 67)',
        );
        assert.equal(
          await child
            .locator('.lab-popover-content')
            .evaluate((node) => getComputedStyle(node).fontFamily),
          'monospace',
        );
        await page.locator('#draft').fill('Retained draft');
        await page.locator('#draft').evaluate((node) => {
          window.originalDraft = node;
        });
        await page.evaluate(() => window.patch({ extra: true }));
        await expect(page.locator('#extra')).toHaveValue('Added');
        assert.equal(
          await page.locator('#draft').evaluate((node) => node === window.originalDraft),
          true,
        );
        await page.getByRole('button', { name: 'Hint trigger', exact: true }).hover();
        await expect(page.getByRole('tooltip')).toBeVisible();
        assert.equal(
          await page
            .getByRole('tooltip')
            .evaluate((node) => getComputedStyle(node).backgroundColor),
          'rgb(89, 67, 45)',
        );
        await page.keyboard.press('Escape');
        await expect(page.getByRole('tooltip')).toBeHidden();
        await expect(child).toBeVisible();
        await expect(parent).toBeVisible();
        await action.focus();
        await page.keyboard.press('Escape');
        await expect(child).toBeHidden();
        await expect(childTrigger).toBeFocused();
        await expect(parent).toBeVisible();
        await childTrigger.click();
        await expect(page.locator('#draft')).toHaveValue('Retained draft');
        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await expect(parent).toBeHidden();
        await expect(
          page.getByRole('button', { name: 'Parent trigger', exact: true }),
        ).toBeFocused();
        results.push(`${engine} ${kind}: nested click/focus, theme, dynamic state, ordered Escape`);
      }

      await page.evaluate(() => window.mount('react', { childDefaultOpen: true }));
      await expect(page.getByRole('dialog', { name: 'Child panel', exact: true })).toBeVisible();
      await page.locator('#inner-action').click();
      assert.deepEqual(await page.evaluate(() => window.actions), ['inner']);
      results.push(`${engine}: initially open child enters above its parent`);

      await page.evaluate(() =>
        window.mount('react', { parentOpen: true, childOpen: false, childDefaultOpen: true }),
      );
      const parent = page.getByRole('dialog', { name: 'Parent panel', exact: true });
      const child = page.getByRole('dialog', { name: 'Child panel', exact: true });
      await expect(child).toBeHidden();
      await page.getByRole('button', { name: 'Child trigger', exact: true }).click();
      await expect
        .poll(() => page.evaluate(() => window.requests.at(-1)))
        .toEqual({ layer: 'child', open: true });
      await expect(child).toBeHidden();
      await page.evaluate(() => window.patch({ childOpen: true }));
      await expect(child).toBeVisible();
      await page.locator('#inner-action').click();
      await page.keyboard.press('Escape');
      await expect
        .poll(() => page.evaluate(() => window.requests.at(-1)))
        .toEqual({ layer: 'child', open: false });
      await expect(child).toBeVisible();
      await expect(parent).toBeVisible();
      await page.locator('#inner-action').click();
      await page.evaluate(() => window.patch({ childOpen: false }));
      await expect(child).toBeHidden();
      await expect(page.getByRole('button', { name: 'Child trigger', exact: true })).toBeFocused();
      results.push(
        `${engine}: controlled nested rejection preserves accepted visibility and interaction`,
      );

      await page.evaluate(() =>
        window.mount('react', { parentOpen: true, childDefaultOpen: true }),
      );
      await page.locator('#draft').fill('Pending child draft');
      await page
        .getByRole('dialog', { name: 'Parent panel', exact: true })
        .evaluate((dialog) => dialog.close());
      await expect
        .poll(() => page.evaluate(() => window.requests))
        .toEqual([{ layer: 'parent', open: false }]);
      await expect(page.getByRole('dialog', { name: 'Child panel', exact: true })).toBeVisible();
      await expect(page.locator('#draft')).toHaveValue('Pending child draft');
      await page.locator('#inner-action').click();
      results.push(`${engine}: rejected parent close preserves its local child overlay`);

      for (const kind of ['react', 'mixed', 'sheet']) {
        await page.evaluate((kind) => window.mount(kind), kind);
        for (const [field, label] of [
          ['select', 'Choice'],
          ['combobox', 'Search'],
        ]) {
          const trigger = page.getByRole('combobox', { name: label, exact: true });
          await trigger.click();
          await page.getByRole('option', { name: 'Beta', exact: true }).click();
          await expect
            .poll(() => page.evaluate(() => window.actions.at(-1)))
            .toEqual({ field, value: ['b'] });
          await trigger.click();
          await expect(page.getByRole('listbox')).toBeVisible();
          await page.keyboard.press('Escape');
          await expect(page.getByRole('listbox')).toBeHidden();
          await expect(
            page.getByRole('dialog', { name: 'Parent panel', exact: true }),
          ).toBeVisible();
          await page.locator('#parent-action').click();
        }
        results.push(
          `${engine} ${kind}: Select/Combobox listboxes remain interactive in the modal`,
        );
      }
      for (const family of ['select', 'combobox']) {
        await page.evaluate((family) => {
          window.mount('react');
          const field = document.createElement(`lab-${family}`);
          field.label = 'Lit field';
          field.items = [
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
          ];
          field.addEventListener('value-change', (event) =>
            window.actions.push(event.detail.value),
          );
          document.getElementById('parent-body').append(field);
        }, family);
        const trigger = page.getByRole('combobox', { name: 'Lit field', exact: true });
        await trigger.click();
        await page.getByRole('option', { name: 'Beta', exact: true }).click();
        await expect.poll(() => page.evaluate(() => window.actions.at(-1))).toEqual(['b']);
        await trigger.click();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('listbox')).toBeHidden();
        await expect(page.getByRole('dialog', { name: 'Parent panel', exact: true })).toBeVisible();
        results.push(`${engine} Lit ${family}: top-layer listbox inside React native dialog`);
      }

      for (const kind of ['react', 'mixed']) {
        await page.evaluate((kind) => window.mount(kind, { parentOpen: true }), kind);
        const parent = page.getByRole('dialog', { name: 'Parent panel', exact: true });
        await page.locator('#parent-action').focus();
        await parent.evaluate((dialog, kind) => {
          dialog.close();
          // The owner can render unrelated content before the native close event.
          if (kind === 'react') window.patch({ extra: true });
          else window.host.description = 'Updated details';
        }, kind);
        await expect
          .poll(() =>
            page.evaluate(() => window.requests.filter((event) => event.layer === 'parent')),
          )
          .toEqual([{ layer: 'parent', open: false }])
          .catch((cause) => {
            throw new Error(`${engine} ${kind}: expected one parent close after a render`, {
              cause,
            });
          });
        await expect(parent).toHaveJSProperty('open', true);
        assert.equal(await parent.evaluate((dialog) => dialog.matches(':modal')), true);
        assert.equal(await page.evaluate(() => document.documentElement.style.overflow), 'hidden');
        await page.locator('#parent-action').click();
        await page.locator('#native-close').evaluate((button) =>
          button.form.addEventListener('submit', (event) => event.preventDefault(), {
            once: true,
          }),
        );
        await page.locator('#native-close').click();
        await expect(parent).toHaveJSProperty('open', true);
        assert.equal(
          await page.evaluate(
            () => window.requests.filter((event) => event.layer === 'parent').length,
          ),
          1,
        );
        await page.locator('#native-close').click();
        await expect
          .poll(
            () =>
              page.evaluate(
                () => window.requests.filter((event) => event.layer === 'parent').length,
              ),
            { message: `${kind} method=dialog proposal` },
          )
          .toBe(2);
        await expect(parent).toHaveJSProperty('open', true);
        if (kind === 'react') await page.evaluate(() => window.patch({ parentOpen: false }));
        else
          await page.evaluate(() => {
            window.host.open = false;
          });
        await expect(parent).toBeHidden();
        assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
        results.push(`${engine} ${kind}: close()/method=dialog are controlled proposals`);
      }

      await page.evaluate(async () => {
        window.mount('react', { parentOpen: true });
        const { mountNativeDialog } = await import('/independent-runtime.js');
        const parent = document.querySelector('dialog[data-scope="dialog"]');
        const child = document.createElement('dialog');
        child.id = 'independent-dialog';
        child.innerHTML = '<button id="independent-action" autofocus>Independent action</button>';
        parent.querySelector('.lab-dialog-content').append(child);
        window.independentRequests = 0;
        const boundary = mountNativeDialog(child, {
          content: () => child,
          trigger: () => document.querySelector('#parent-action'),
          onDismiss: () => {
            window.independentRequests++;
            boundary.update(false, true, false);
          },
        });
        window.independentBoundary = boundary;
        child.addEventListener('beforetoggle', (event) => event.preventDefault(), { once: true });
        boundary.update(true, true, true);
      });
      const independentDialog = page.locator('#independent-dialog');
      await expect(independentDialog).toHaveJSProperty('open', false);
      await independentDialog.evaluate((dialog) => {
        dialog
          .querySelector('button')
          .addEventListener('focus', () => dialog.close(), { once: true });
        window.independentBoundary.update(true, true, true);
        // A second render must not swallow the close triggered inside showModal().
        window.independentBoundary.update(true, true, true);
      });
      await expect
        .poll(() => page.evaluate(() => ({ autofocusCloseRequests: window.independentRequests })))
        .toEqual({ autofocusCloseRequests: 1 });
      await expect(independentDialog).toHaveJSProperty('open', false);
      await page.evaluate(() => window.independentBoundary.update(true, true, true));
      await expect(independentDialog).toHaveJSProperty('open', true);
      await page.locator('#independent-action').click();
      await page.evaluate(() => window.patch({ parentOpen: false }));
      await expect(independentDialog).toHaveJSProperty('open', false);
      assert.equal(await page.evaluate(() => window.independentRequests), 2);
      assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
      await page.evaluate(() => {
        window.patch({ parentOpen: true });
        window.independentBoundary.update(true, true, true);
      });
      await page.locator('#independent-action').click();
      await page.keyboard.press('Escape');
      await expect(independentDialog).toHaveJSProperty('open', false);
      await expect(page.getByRole('dialog', { name: 'Parent panel', exact: true })).toBeVisible();
      assert.equal(await page.evaluate(() => window.independentRequests), 3);
      assert.equal(await page.evaluate(() => document.documentElement.style.overflow), 'hidden');
      await page.evaluate(() => {
        window.patch({ parentOpen: false });
        window.independentBoundary.dispose();
        document.querySelector('#independent-dialog').remove();
      });
      assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
      results.push(`${engine}: independent bundles share dismissal and scroll ownership`);

      await page.evaluate(() => window.mount('slider'));
      await expect(page.getByRole('slider')).toHaveCount(0);
      await page.evaluate(() => window.patch({ value: [35] }));
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '35');
      await page.locator('#fieldset').evaluate((fieldset) => {
        fieldset.disabled = true;
      });
      await expect(page.getByRole('slider')).toHaveAttribute('aria-disabled', 'true');
      assert.deepEqual(await page.locator('#form').evaluate((form) => [...new FormData(form)]), []);
      await page.locator('#fieldset').evaluate((fieldset) => {
        fieldset.disabled = false;
      });
      await expect(page.getByRole('slider')).not.toHaveAttribute('aria-disabled', 'true');
      await page.getByRole('slider').focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => page.evaluate(() => window.requests.at(-1))).toEqual([36]);
      const beforeReset = await page.evaluate(() => window.requests.length);
      await page.locator('#form').evaluate(async (form) => {
        form.reset();
        await new Promise(requestAnimationFrame);
      });
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '35');
      assert.deepEqual(await page.locator('#form').evaluate((form) => [...new FormData(form)]), [
        ['amount', '35'],
      ]);
      assert.equal(await page.evaluate(() => window.requests.length), beforeReset);
      results.push(`${engine}: Slider late hidden input binds fieldset and quiet native reset`);
      assert.deepEqual(errors, []);
      assert.deepEqual(await page.evaluate(() => window.motionErrors), []);
    } finally {
      await browser.close();
    }
  }
  console.info(
    JSON.stringify(
      {
        passed: results.length,
        results,
        css: [...styles.keys()].map((path) => path.slice(root.length + 1)),
      },
      null,
      2,
    ),
  );
} finally {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
}
