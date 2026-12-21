import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, webkit } from '@playwright/test';

// A small source bundle isolates the contracts from docs content and package builds.
const require = createRequire(import.meta.url);
const viteRequire = createRequire(require.resolve('vite/package.json'));
const { build } = await import(pathToFileURL(viteRequire.resolve('esbuild')).href);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const tagsPaint = (
  await Promise.all(
    [
      require.resolve('@labpics/ui-core/theme.css'),
      require.resolve('@labpics/ui-core/control-geometry.css'),
      resolve(root, 'packages/react/src/tags-input.css'),
    ].map((path) => readFile(path, 'utf8')),
  )
).join('\n');
const pinDraftProps = { label: 'Code', name: 'pin', required: true, count: 4 };
const { createElement } = require('react');
const { renderToString } = require('react-dom/server');
const { PinInput: ServerPin } = require('@labpics/ui-react/pin-input');
const pinDraftHtml = renderToString(createElement(ServerPin, pinDraftProps), {
  identifierPrefix: 'pin-draft-',
});
const numberDraftProps = { label: 'Copies', name: 'copies', defaultValue: '3', max: 50 };
const { NumberInput: ServerNumber } = require('@labpics/ui-react/number-input');
const numberDraftHtml = renderToString(createElement(ServerNumber, numberDraftProps), {
  identifierPrefix: 'number-draft-',
});
const { html, renderToString: renderLit } = require('@labpics/ui-core/ssr');
require('@labpics/ui-core/number-input');
const litQuantity = renderLit(
  html`<lab-number-input label="Copies" name="copies" default-value="3" max="50"></lab-number-input>`,
);
const families = ['number-input', 'pin-input', 'slider', 'tags-input', 'combobox'];
const defaults = {
  'number-input': '2',
  'pin-input': ['1', '2'],
  slider: [25],
  'tags-input': ['one'],
  combobox: ['a'],
};
const controlled = {
  'number-input': '4',
  'pin-input': ['3', '4'],
  slider: [40],
  'tags-input': ['two'],
  combobox: ['b'],
};
const expected = {
  'number-input': '2',
  'pin-input': '12',
  slider: '25',
  'tags-input': 'one',
  combobox: 'a',
};
const expectedControlled = {
  'number-input': '4',
  'pin-input': '34',
  slider: '40',
  'tags-input': 'two',
  combobox: 'b',
};
const built = await build({
  stdin: {
    resolveDir: resolve(root, 'apps/docs'),
    loader: 'jsx',
    contents: `
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import React,{useState} from 'react';import {createRoot,hydrateRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {NumberInput} from '@labpics/ui-react/number-input';
import {PinInput} from '@labpics/ui-react/pin-input';
import {Slider} from '@labpics/ui-react/slider';
import {TagsInput} from '@labpics/ui-react/tags-input';
import {Combobox} from '@labpics/ui-react/combobox';
import {Dialog} from '@labpics/ui-react/dialog';
import {Popover} from '@labpics/ui-react/popover';
import {Tooltip} from '@labpics/ui-react/tooltip';
import {Button} from '@labpics/ui-react/button';
import {Tabs,Tab,TabPanel} from '@labpics/ui-react/tabs';import '@labpics/ui-core/tabs';
import '@labpics/ui-core/number-input';import '@labpics/ui-core/pin-input';import '@labpics/ui-core/slider';
import '@labpics/ui-core/tags-input';import '@labpics/ui-core/combobox';
import '@labpics/ui-core/dialog';import '@labpics/ui-core/alert-dialog';import '@labpics/ui-core/popover';
import '@labpics/ui-core/tooltip';import '@labpics/ui-core/button';
const components={'number-input':NumberInput,'pin-input':PinInput,slider:Slider,'tags-input':TagsInput,combobox:Combobox,dialog:Dialog,popover:Popover,tooltip:Tooltip};
const items=[{value:'a',label:'Alpha'},{value:'b',label:'Beta'},{value:'c',label:'Disabled',disabled:true}];
window.hydratePinDraft=()=>{
  window.pinCompletions=[];
  hydrateRoot(document.getElementById('pin-draft'),
    <PinInput {...${JSON.stringify(pinDraftProps)}} onValueComplete={(_,value)=>window.pinCompletions.push(value)} />,
    {identifierPrefix:'pin-draft-'});
};
window.hydrateNumberDraft=()=>{
  hydrateRoot(document.getElementById('number-draft'),
    <NumberInput {...${JSON.stringify(numberDraftProps)}} onValueChange={window.saveCopies} />,
    {identifierPrefix:'number-draft-'});
};
let reactRoot;let generation=0;window.requests=[];
const completePin=code=>{
  window.pinCompletions.push(code);
  if(window.submitCompletedPin)document.getElementById('form').requestSubmit();
};
function Fixture({family,props}) {
  const [current,setCurrent]=useState(props);window.patchReact=patch=>flushSync(()=>setCurrent(value=>({...value,...patch})));
  const Component=components[family];const overlay=['dialog','popover','tooltip'].includes(family);
  const control=overlay?<Component {...current} heading="Heading" content={<button type="button" data-body>Body</button>}
    onOpenChange={open=>window.requests.push(open)} trigger={({props,ref})=><Button {...props} ref={ref}>Open</Button>}/>:
    <Component label="Field" name="field" count={2} items={items} {...current}
      onValueComplete={family==='pin-input'?(_,code)=>completePin(code):undefined}
      onValueChange={value=>{
        window.requests.push(value);
        if(family==='combobox') window.saveRecipient?.(value);
        if(family==='tags-input'&&window.acceptTagEdits)setCurrent(current=>({...current,value}));
        const submitMode=family==='slider'?window.submitSliderChange:
          family==='number-input'?window.submitNumberChange:undefined;
        if(submitMode) {
          if(submitMode==='accept') window.patchReact({value});
          document.getElementById('form').requestSubmit();
        }
      }}/>;
  return <form id="form"><fieldset id="fieldset">{control}</fieldset><button type="reset">Reset</button><button type="button" id="outside">Outside</button></form>;
}
window.mountReact=(family,props,inShadow)=>{
  window.requests=[];window.pinCompletions=[];window.submitCompletedPin=false;window.acceptTagEdits=false;if(reactRoot)flushSync(()=>reactRoot.unmount());
  const mount=document.getElementById('mount');mount.replaceChildren();
  const shadow=inShadow?mount.appendChild(document.createElement('div')).attachShadow({mode:'open'}):null;
  const target=shadow?.appendChild(document.createElement('div'))??mount;
  reactRoot=createRoot(target);
  flushSync(()=>reactRoot.render(<Fixture key={++generation} family={family} props={props}/>));
};
window.mountLit=(family,props)=>{
  window.requests=[];window.pinCompletions=[];window.submitCompletedPin=false;window.acceptTagEdits=false;if(reactRoot){flushSync(()=>reactRoot.unmount());reactRoot=undefined;}
  const mount=document.getElementById('mount');mount.innerHTML='<form id="form"><fieldset id="fieldset"></fieldset><button type="reset">Reset</button><button type="button" id="outside">Outside</button></form>';
  const element=document.createElement('lab-'+family);element.id='field';element.label='Field';element.name='field';element.count=2;element.items=items;
  Object.assign(element,props);element.addEventListener('value-change',event=>{
    window.requests.push(event.detail.value);
    if(family==='combobox') window.saveRecipient?.(event.detail.value);
    if(family==='tags-input'&&window.acceptTagEdits)element.value=event.detail.value;
  });
  element.addEventListener('open-change',event=>window.requests.push(event.detail.open));
  element.addEventListener('value-complete',event=>completePin(event.detail.valueAsString));
  document.getElementById('fieldset').append(element);window.field=element;
};
window.mountRouteTabs=(renderer)=>{
  if(reactRoot){flushSync(()=>reactRoot.unmount());reactRoot=undefined;}
  history.replaceState(null,'',location.pathname);
  const mount=document.getElementById('mount');mount.replaceChildren();
  const route=()=>location.hash==='#history'?'history':'draft';
  const navigate=(value)=>{if(route()!==value)history.pushState(null,'','#'+value);};
  if(renderer==='lit'){
    mount.innerHTML='<button data-before>Before</button><lab-tabs><button slot="draft">Draft action</button><button slot="history">History action</button></lab-tabs><button>Footer action</button>';
    const tabs=mount.querySelector('lab-tabs');
    tabs.items=[{value:'draft',label:'Draft'},{value:'history',label:'History'}];tabs.value=route();
    tabs.addEventListener('value-change',event=>{navigate(event.detail.value);tabs.value=event.detail.value;});
    window.onpopstate=()=>{tabs.value=route();};
  }else{
    function RouteTabs(){
      const [value,setValue]=React.useState(route);
      const [historyOpen,setHistoryOpen]=React.useState(true);
      React.useEffect(()=>{window.onpopstate=()=>setValue(route());return()=>{window.onpopstate=null;};},[]);
      React.useEffect(()=>{
        if(!historyOpen){navigate('draft');setValue('draft');}
      },[historyOpen]);
      return <><button data-before>Before</button><Tabs value={value} onValueChange={next=>{navigate(next);setValue(next);}}>
        <Tab value="draft">Draft</Tab>{historyOpen&&<Tab value="history">History</Tab>}
        <TabPanel value="draft"><button>Draft action</button></TabPanel>
        {historyOpen&&<TabPanel value="history"><button onKeyDown={event=>{if(event.key==='Delete')setHistoryOpen(false);}}>History action</button></TabPanel>}
      </Tabs><button>Footer action</button></>;
    }
    reactRoot=createRoot(mount);flushSync(()=>reactRoot.render(<RouteTabs/>));
  }
};window.ready=true;
`,
  },
  tsconfig: resolve(root, 'tsconfig.base.json'),
  bundle: true,
  // Published entry annotations describe dist chunks; these probes import source.
  ignoreAnnotations: true,
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  plugins: [
    {
      name: 'contract-css',
      setup(build) {
        build.onResolve({ filter: /\.css$/ }, (args) => ({
          path: args.path,
          namespace: 'contract-css',
        }));
        build.onLoad({ filter: /.*/, namespace: 'contract-css' }, () => ({
          contents: '',
          loader: 'js',
        }));
      },
    },
  ],
  write: false,
  format: 'esm',
  logLevel: 'silent',
});
const server = createServer((request, response) => {
  if (request.url === '/client.js')
    response.setHeader('Content-Type', 'text/javascript').end(built.outputFiles[0].text);
  else if (request.url === '/lit-number-draft')
    response.end(
      `<!doctype html><meta charset="utf-8"><form id="copies">${litQuantity}<button type="reset">Reset copies</button></form>`,
    );
  else if (request.url === '/pin-draft')
    response.end(
      `<!doctype html><meta charset="utf-8"><form id="form"><div id="pin-draft">${pinDraftHtml}</div><button type="submit">Continue</button></form><form id="copies"><div id="number-draft">${numberDraftHtml}</div><button type="reset">Reset copies</button></form><script type="module" src="/client.js"></script>`,
    );
  else
    response.end(
      '<!doctype html><html><body><div id="mount"></div><script type="module" src="/client.js"></script></body></html>',
    );
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));

const formValue = (page) => page.locator('#form').evaluate((form) => [...new FormData(form)]);
async function accepted(page, value) {
  try {
    await expect.poll(() => formValue(page)).toEqual([['field', value]]);
  } catch (error) {
    console.error(
      await page.evaluate(() => ({
        html: document.getElementById('form').outerHTML,
        definition: window.field?.constructor.name,
        shadow: window.field?.shadowRoot?.innerHTML.slice(-5000),
        value: window.field?.currentValue,
        associated: window.field?.constructor.formAssociated,
      })),
    );
    throw error;
  }
}
async function mount(page, renderer, family, props, inShadow = false) {
  await page.evaluate(
    ({ renderer, family, props, inShadow }) =>
      window[renderer === 'lit' ? 'mountLit' : 'mountReact'](family, props, inShadow),
    { renderer, family, props, inShadow },
  );
  await expect(page.locator('#form')).toBeVisible();
}
const selector = (renderer, family, part) =>
  renderer === 'lit' ? `lab-${family} .${part}` : `.lab-${family}-${part}`;
async function edit(page, renderer, family) {
  if (family === 'number-input') await page.locator(selector(renderer, family, 'input')).fill('9');
  if (family === 'pin-input')
    await page
      .locator(selector(renderer, family, 'segment'))
      .first()
      .fill('9');
  if (family === 'slider')
    await page
      .locator(selector(renderer, family, 'thumb'))
      .first()
      .press('ArrowRight');
  if (family === 'tags-input') {
    const input = page.locator(selector(renderer, family, 'input'));
    await input.fill('new');
    await input.press('Enter');
  }
  if (family === 'combobox') {
    const input = page.locator(selector(renderer, family, 'input'));
    await input.fill('Alpha');
    await page
      .locator(selector(renderer, family, 'item'))
      .filter({ hasText: 'Alpha' })
      .click();
  }
}

const { createElement: h } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { Combobox: ReactCombobox } = require('@labpics/ui-react/combobox');
const regions = [
  { value: 'eu', label: 'Europe' },
  { value: 'na', label: 'North America' },
  { value: 'retired', label: 'Retired region', disabled: true },
];
const serverCombobox = Object.entries({
  required: { required: true },
  optional: {},
  disabledChoice: { required: true, defaultValue: ['retired'] },
  external: { required: true, form: 'external' },
  multiple: { required: true, multiple: true, defaultValue: ['na', 'eu'] },
})
  .map(([id, props]) => {
    const field = h(ReactCombobox, { label: 'Region', name: 'region', items: regions, ...props });
    const form = h(
      'form',
      { id },
      props.form ? null : field,
      h('button', { type: 'submit' }, 'Save'),
    );
    return renderToStaticMarkup(props.form ? h('section', null, form, field) : form, {
      identifierPrefix: `combobox-${id}-`,
    });
  })
  .join('');

const results = [];
try {
  for (const [engine, kind] of Object.entries({ chromium, webkit })) {
    if (process.env.LAB_TEST_ENGINE && process.env.LAB_TEST_ENGINE !== engine) continue;
    const browser = await kind.launch({ headless: true });
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (error) => {
        errors.push(error.message);
        console.error(error.message);
      });
      await page.setContent(serverCombobox);
      // Search drafts cannot satisfy a required selection before React starts.
      await page.locator('#required').getByRole('combobox').fill('Europe');
      const serverSubmissions = await page.locator('form').evaluateAll((forms) =>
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
      assert.deepEqual(serverSubmissions, {
        required: null,
        optional: [],
        disabledChoice: null,
        external: null,
        multiple: [
          ['region', 'na'],
          ['region', 'eu'],
        ],
      });
      results.push(`${engine} React Combobox: native validation before hydration`);

      await page.goto(`http://127.0.0.1:${server.address().port}`);
      await page.waitForFunction(() => window.ready);
      for (const renderer of ['lit', 'react'])
        for (const family of families) {
          const props = { defaultValue: defaults[family], value: controlled[family] };
          await mount(page, renderer, family, props);
          await accepted(page, expectedControlled[family]);
          await edit(page, renderer, family);
          await expect.poll(() => page.evaluate(() => window.requests.length)).toBeGreaterThan(0);
          await accepted(page, expectedControlled[family]);
          if (family === 'number-input')
            await expect(page.locator(selector(renderer, family, 'input'))).toHaveValue('4');
          if (family === 'pin-input')
            await expect(page.locator(selector(renderer, family, 'segment')).first()).toHaveValue(
              '3',
            );
          if (family === 'combobox')
            await expect(page.locator(selector(renderer, family, 'input'))).toHaveValue('Beta');
          await page.getByRole('button', { name: 'Reset', exact: true }).click();
          await accepted(page, expectedControlled[family]);
          await page.evaluate(() => {
            document.getElementById('fieldset').disabled = true;
          });
          await expect.poll(() => formValue(page)).toEqual([]);
          await page.evaluate(() => {
            document.getElementById('fieldset').disabled = false;
          });
          await accepted(page, expectedControlled[family]);

          await mount(page, renderer, family, { defaultValue: defaults[family] });
          await accepted(page, expected[family]);
          // Combobox edits to Alpha; start with Beta to observe the transition.
          if (family === 'combobox') await mount(page, renderer, family, { defaultValue: ['b'] });
          await edit(page, renderer, family);
          const changed = await formValue(page);
          assert.notDeepEqual(changed, [['field', family === 'combobox' ? 'b' : expected[family]]]);
          const requests = await page.evaluate(() => window.requests.length);
          await page.evaluate(() => {
            const form = document.getElementById('form');
            form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
            form.reset();
          });
          await expect.poll(() => formValue(page)).toEqual(changed);
          await page.getByRole('button', { name: 'Reset', exact: true }).click();
          await accepted(page, family === 'combobox' ? 'b' : expected[family]);
          assert.equal(
            await page.evaluate(() => window.requests.length),
            requests,
            `${renderer} ${family}: reset must be silent; ${JSON.stringify(await page.evaluate(() => window.requests))}`,
          );
          results.push(
            `${engine} ${renderer} ${family}: controlled, submit, fieldset, cancelled/silent reset`,
          );
        }

      for (const renderer of ['lit', 'react'])
        for (const family of families.filter((family) => family !== 'slider')) {
          await mount(page, renderer, family, {
            required: true,
            defaultValue: family === 'number-input' ? '' : [],
          });
          await expect
            .poll(() => page.locator('#form').evaluate((form) => form.checkValidity()))
            .toBe(false);
          await page.evaluate(() => {
            document.getElementById('fieldset').disabled = true;
          });
          await expect
            .poll(() => page.locator('#form').evaluate((form) => form.checkValidity()))
            .toBe(true);
        }

      for (const renderer of ['lit', 'react'])
        for (const family of families) {
          await mount(page, renderer, family, { defaultValue: defaults[family] });
          await accepted(page, expected[family]);
          await page.evaluate((renderer) => {
            document
              .getElementById('mount')
              .insertAdjacentHTML('beforeend', '<form id="external"></form>');
            if (renderer === 'lit') window.field.setAttribute('form', 'external');
            else window.patchReact({ form: 'external' });
          }, renderer);
          await expect
            .poll(() => page.locator('#external').evaluate((form) => [...new FormData(form)]))
            .toEqual([['field', expected[family]]]);
          await expect.poll(() => formValue(page)).toEqual([]);
          await page.evaluate((renderer) => {
            if (renderer === 'lit') window.field.invalid = true;
            else window.patchReact({ invalid: true });
          }, renderer);
          await expect
            .poll(() => page.locator('#external').evaluate((form) => form.checkValidity()))
            .toBe(false);
          assert.equal(await page.locator('#form').evaluate((form) => form.checkValidity()), true);
        }
      for (const renderer of ['lit', 'react']) {
        for (const controlled of [false, true]) {
          const props = { count: controlled ? 6 : 4, required: true, defaultValue: ['7', '3'] };
          await mount(
            page,
            renderer,
            'pin-input',
            controlled ? { ...props, value: ['7', '3', '5', '9', '2'] } : props,
          );
          const boxes = page.locator(selector(renderer, 'pin-input', 'segment'));
          const firstBox = await boxes.first().elementHandle();
          const changeLength = (count) =>
            page.evaluate(
              ({ renderer, count }) => {
                if (renderer === 'lit') window.field.count = count;
                else window.patchReact({ count });
              },
              { renderer, count },
            );
          if (controlled) await boxes.last().focus();
          else {
            await expect(boxes).toHaveCount(4);
            await boxes.nth(1).press('4');
            await accepted(page, '74');
            await changeLength(6);
            await expect(boxes).toHaveCount(6);
            await accepted(page, '74');

            await page.locator('#form').evaluate((form) => {
              window.submitCompletedPin = true;
              window.pinSubmissions = [];
              form.addEventListener('submit', (event) => {
                event.preventDefault();
                window.pinSubmissions.push(new FormData(form).get('field'));
              });
              const text = document.createElement('textarea');
              text.setAttribute('aria-label', 'Code from email');
              text.value = '735921';
              form.after(text);
            });
            const copiedCode = page.getByRole('textbox', { name: 'Code from email' });
            await copiedCode.press('Control+a');
            await copiedCode.press('Control+c');
            await boxes.last().press('Control+v');
            await expect.poll(() => page.evaluate(() => window.pinSubmissions)).toEqual(['735921']);
            await accepted(page, '735921');
            await copiedCode.evaluate((node) => node.remove());
            await boxes.last().press('Backspace');
            await boxes.last().focus();
          }
          await expect(boxes.last()).toBeFocused();
          await accepted(page, '73592');
          await changeLength(4);
          await expect(boxes).toHaveCount(4);
          await accepted(page, '7359');
          assert.equal(await boxes.first().evaluate((box, first) => box === first, firstBox), true);
          const tabStop = page.locator(
            `${selector(renderer, 'pin-input', 'segment')}[tabindex="0"]`,
          );
          await expect(tabStop).toHaveCount(1);

          const reset = page.getByRole('button', { name: 'Reset', exact: true });
          await reset.press('Shift+Tab');
          await expect(tabStop).toBeFocused();
          await page.locator('#form').evaluate((form) => {
            form.addEventListener('reset', () => document.getElementById('outside').focus(), {
              once: true,
            });
          });
          await reset.press('Enter');
          await accepted(page, controlled ? '7359' : '73');
          await expect(page.locator('#outside')).toBeFocused();
          assert.deepEqual(
            await page.evaluate(() => window.pinCompletions),
            controlled ? [] : ['735921'],
          );
          if (!controlled)
            assert.deepEqual(await page.evaluate(() => window.pinSubmissions), ['735921']);
        }
        results.push(
          `${engine} ${renderer} PinInput: code length, complete paste and silent reset`,
        );
      }

      const pinPage = await browser.newPage();
      pinPage.on('pageerror', (error) => errors.push(error.message));
      await pinPage.goto(`http://127.0.0.1:${server.address().port}/pin-draft`);
      await pinPage.waitForFunction(() => window.ready);
      const digits = pinPage.locator('.lab-pin-input-segment');
      await digits.first().fill('2468');
      await pinPage.evaluate(() => {
        window.pinSubmissions = [];
        document.querySelector('form').addEventListener('submit', (event) => {
          event.preventDefault();
          window.pinSubmissions.push(new FormData(event.currentTarget).get('pin'));
        });
        window.hydratePinDraft();
      });
      await expect(digits.last()).toHaveValue('8');
      await expect(digits.first()).toBeFocused();
      await expect.poll(() => formValue(pinPage)).toEqual([['pin', '2468']]);
      await pinPage.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      assert.deepEqual(await pinPage.evaluate(() => window.pinCompletions), []);
      assert.deepEqual(await pinPage.evaluate(() => window.pinSubmissions), []);
      await digits.last().press('Backspace');
      await expect.poll(() => formValue(pinPage)).toEqual([['pin', '246']]);
      await digits.last().press('9');
      await expect.poll(() => pinPage.evaluate(() => window.pinCompletions)).toEqual(['2469']);
      await pinPage.getByRole('button', { name: 'Continue', exact: true }).click();
      assert.deepEqual(await pinPage.evaluate(() => window.pinSubmissions), ['2469']);
      results.push(`${engine} React PinInput: pre-hydration draft and explicit completion`);

      for (const renderer of ['react', 'lit']) {
        if (renderer === 'lit')
          await pinPage.goto(`http://127.0.0.1:${server.address().port}/lit-number-draft`);
        const copies = pinPage.getByRole('spinbutton', { name: 'Copies' });
        await copies.fill('42.');
        await pinPage.locator('#copies').evaluate((form) => {
          window.savedCopies = [];
          window.attemptedCopies = [];
          window.saveCopies = (value) => {
            window.attemptedCopies.push(value);
            form.requestSubmit();
          };
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            window.savedCopies.push(new FormData(form).get('copies'));
          });
          form.addEventListener('value-change', (event) => window.saveCopies(event.detail.value));
        });
        if (renderer === 'react') await pinPage.evaluate(() => window.hydrateNumberDraft());
        else await pinPage.addScriptTag({ type: 'module', url: '/client.js' });
        await expect(copies).toHaveAttribute('aria-valuenow', '42');
        await expect(copies).toBeFocused();
        await expect(copies).toHaveValue('42.');
        assert.deepEqual(await pinPage.evaluate(() => window.attemptedCopies), []);
        await copies.press('5');
        await expect(copies).toHaveValue('42.5');
        await copies.press('ArrowUp');
        await expect(copies).toHaveAttribute('aria-valuenow', '43.5');
        await copies.fill('99');
        await expect(copies).toHaveAttribute('aria-valuenow', '99');
        await copies.fill('6');
        await expect
          .poll(() => pinPage.evaluate(() => [window.attemptedCopies, window.savedCopies]))
          .toEqual([
            ['42.5', '43.5', '99', '6'],
            ['42.5', '43.5', '6'],
          ]);
        await pinPage.getByRole('button', { name: 'Reset copies' }).click();
        await expect(copies).toHaveValue('3');
        results.push(`${engine} ${renderer} NumberInput: continue a pre-hydration draft and reset`);
      }
      await pinPage.close();

      for (const [value, mode, input, visible, saved] of [
        ['3', 'refuse', '7', '3', ['3']],
        ['', 'refuse', '7', '', []],
        ['1234', 'accept', '76', '176234', ['17234', '176234']],
      ]) {
        await mount(page, 'react', 'number-input', { value, required: true });
        const copies = page.getByRole('spinbutton', { name: 'Field' });
        await page.locator('#form').evaluate((form, mode) => {
          window.submitNumberChange = mode;
          window.savedNumber = [];
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            window.savedNumber.push(new FormData(form).get('field'));
          });
        }, mode);
        await copies.focus();
        if (mode === 'accept') await copies.evaluate((input) => input.setSelectionRange(1, 1));
        else await copies.selectText();
        await page.keyboard.type(input);
        await expect(copies).toHaveValue(visible);
        assert.deepEqual(
          await page.evaluate(() => window.requests),
          mode === 'accept' ? saved : [input],
        );
        assert.deepEqual(await page.evaluate(() => window.savedNumber), saved);
      }
      await page.evaluate(() => {
        window.submitNumberChange = undefined;
      });
      results.push(
        `${engine} React NumberInput: submit the accepted number without moving the caret`,
      );

      for (const renderer of ['lit', 'react']) {
        for (const [draft, cancel, expected] of [
          ['renamed', false, 'renamed,two'],
          ['one more', true, 'one,two'],
          ['two', false, 'one,two'],
          ['', false, 'one,two'],
        ]) {
          await mount(page, renderer, 'tags-input', { defaultValue: ['one', 'two'] });
          const form = page.locator('#form');
          await form.evaluate((node) => {
            const save = document.createElement('button');
            save.textContent = 'Save tags';
            node.append(save);
            node.addEventListener('submit', (event) => {
              event.preventDefault();
              node.dataset.saved = String(new FormData(node).get('field'));
            });
          });
          await form.getByText('one', { exact: true }).dblclick();
          const editor = form.getByRole('textbox', { name: /Editing tag/ });
          await editor.fill(draft);
          if (cancel) await editor.press('Escape');
          await form.getByRole('button', { name: 'Save tags' }).click();
          await expect
            .poll(async () =>
              (await form.getAttribute('data-saved'))?.split(',').map((tag) => tag.trim()),
            )
            .toEqual(expected.split(','));
        }
        results.push(`${engine} ${renderer} TagsInput: Save commits edits; Escape cancels`);
        const tagPage = await browser.newPage({
          viewport: { width: 390, height: 780 },
          hasTouch: true,
        });
        tagPage.setDefaultTimeout(5000);
        await tagPage.goto(`http://127.0.0.1:${server.address().port}`);
        await tagPage.waitForFunction(() => window.ready);
        await tagPage.addStyleTag({
          content: `${tagsPaint}
            body { margin: 0; padding: 16px; font: 16px system-ui; }
            form > button { margin: 8px 3px; }
            fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }`,
        });
        tagPage.on('pageerror', (error) => errors.push(error.message));
        for (const [received, continues, accepts, saved] of [
          [['urgent', 'docs', 'release', 'design'], true, true, 'urgent, docs, production, design'],
          [['docs', 'design'], false, true, 'docs, design'],
          [['design', 'release', 'docs', 'urgent'], true, false, 'design, release, docs, urgent'],
        ]) {
          await mount(tagPage, renderer, 'tags-input', {
            value: ['design', 'release', 'docs', 'urgent'],
          });
          const form = tagPage.locator('#form');
          await form.evaluate((node, accepts) => {
            window.acceptTagEdits = accepts;
            window.savedTags = [];
            document.documentElement.classList.add('lab-scope');
            document.documentElement.dataset.theme = 'light';
            node.querySelector('button[type="reset"]').remove();
            node.querySelector('#outside').remove();
            const save = document.createElement('button');
            save.textContent = 'Save tags';
            node.append(save);
            node.addEventListener('submit', (event) => {
              event.preventDefault();
              window.savedTags.push(new FormData(node).get('field'));
            });
          }, accepts);
          await form.getByText('release', { exact: true }).dblclick();
          const editor = form.getByRole('textbox', { name: /Editing tag release/ });
          await expect(editor).toBeFocused();
          await editor.press('Control+a');
          await tagPage.keyboard.type('productn');
          await tagPage.keyboard.press('ArrowLeft');
          await expect(editor).toHaveValue('productn');
          assert.deepEqual(
            await editor.evaluate((input) => {
              window.tagEditor = input;
              return [input.selectionStart, input.selectionEnd];
            }),
            [7, 7],
          );
          await tagPage.evaluate(
            ({ renderer, received }) => {
              if (renderer === 'react') window.patchReact({ value: received });
              else window.field.value = received;
            },
            { renderer, received },
          );
          await expect
            .poll(() => form.evaluate((node) => new FormData(node).get('field')))
            .toBe(received.join(', '));
          assert.deepEqual(await tagPage.evaluate(() => window.requests), []);
          if (continues) {
            await expect(editor).toBeFocused();
            assert.deepEqual(
              await editor.evaluate((input) => [
                input === window.tagEditor,
                input.value,
                input.selectionStart,
                input.selectionEnd,
              ]),
              [true, 'productn', 7, 7],
            );
            await tagPage.keyboard.type('io');
            await expect(editor).toHaveValue('production');
          } else {
            await expect(form.getByRole('textbox', { name: /Editing tag/ })).toHaveCount(0);
          }
          const save = form.getByRole('button', { name: 'Save tags' });
          await expect(save).toBeVisible();
          const box = await save.boundingBox();
          const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
          const control = form.locator('[data-scope="tags-input"][data-part="control"]');
          const inlineSize = () =>
            control.evaluate((node) => [node.style.inlineSize, node.style.blockSize]);
          const naturalSize = await inlineSize();
          await tagPage.mouse.move(point.x, point.y);
          await tagPage.mouse.down();
          try {
            if (continues)
              await expect.poll(() => tagPage.evaluate(() => window.requests.length)).toBe(1);
            await expect
              .poll(() => form.evaluate((node) => new FormData(node).get('field')))
              .toBe(saved);
            assert.equal(
              await save.evaluate(
                (node, at) => document.elementFromPoint(at.x, at.y) === node,
                point,
              ),
              true,
              'Save stayed under the pointer while blur committed the tag',
            );
          } finally {
            await tagPage.mouse.up();
          }
          await expect.poll(() => tagPage.evaluate(() => window.savedTags)).toEqual([saved]);
          await expect.poll(inlineSize).toEqual(naturalSize);
          assert.deepEqual(
            await tagPage.evaluate(() => window.requests),
            continues ? [received.map((tag) => (tag === 'release' ? 'production' : tag))] : [],
          );
        }
        results.push(
          `${engine} ${renderer} TagsInput: Save follows the edited tag through a refresh`,
        );

        for (const pointer of ['mouse', 'touch']) {
          await mount(tagPage, renderer, 'tags-input', { value: ['design', 'release', 'docs'] });
          const tagForm = tagPage.locator('#form');
          await tagForm.evaluate((node) => {
            window.acceptTagEdits = true;
            window.savedTags = [];
            const save = document.createElement('button');
            save.textContent = 'Save tags';
            node.append(save);
            node.addEventListener('submit', (event) => {
              event.preventDefault();
              window.savedTags.push(new FormData(node).get('field'));
            });
          });
          await tagForm.getByText('release', { exact: true }).dblclick();
          const inlineTag = tagForm.getByRole('textbox', { name: /Editing tag release/ });
          await expect(inlineTag).toBeFocused();
          const originalWidth = (await inlineTag.boundingBox()).width;
          await inlineTag.press('Control+a');
          await tagPage.keyboard.type('retirement');
          await expect(inlineTag).toHaveValue('retirement');
          await expect
            .poll(async () => (await inlineTag.boundingBox()).width)
            .toBeGreaterThan(originalWidth);
          const removeDocs = tagForm.getByRole('button', { name: 'Delete docs' });
          if (pointer === 'touch') {
            await removeDocs.tap();
          } else {
            // The editor can still grow on an animation frame after the first width change.
            await removeDocs.hover();
            await tagPage.mouse.down();
            try {
              await expect(inlineTag).toBeFocused();
              await expect(removeDocs).toBeVisible();
            } finally {
              await tagPage.mouse.up();
            }
          }
          await expect(removeDocs).toHaveCount(0);
          await expect(inlineTag).toBeFocused();
          await expect(inlineTag).toHaveValue('retirement');
          assert.deepEqual(await tagPage.evaluate(() => window.savedTags), []);
          assert.deepEqual(await tagPage.evaluate(() => window.requests), [['design', 'release']]);
          const save = tagForm.getByRole('button', { name: 'Save tags' });
          if (pointer === 'touch') await save.tap();
          else await save.click();
          await expect
            .poll(() => tagPage.evaluate(() => window.savedTags))
            .toEqual(['design, retirement']);
        }
        await tagPage.close();
        results.push(`${engine} ${renderer} TagsInput: Delete a neighbor without losing the edit`);
      }

      for (const renderer of ['lit', 'react']) {
        for (const mode of renderer === 'react'
          ? ['local', 'reject', 'accept']
          : ['local', 'reject']) {
          const controlled = mode !== 'local';
          await mount(page, renderer, 'slider', {
            defaultValue: [10, 20],
            ...(controlled ? { value: [10, 20] } : {}),
          });
          const form = page.locator('#form');
          await form.evaluate(
            (node, { renderer, mode }) => {
              window.submitSliderChange = renderer === 'react' ? mode : false;
              if (renderer === 'lit')
                window.field.addEventListener('value-change', () => node.requestSubmit());
              node.addEventListener('submit', (event) => {
                event.preventDefault();
                node.dataset.savedRange = JSON.stringify(Array.from(new FormData(node)));
              });
            },
            { renderer, mode },
          );
          await form.getByRole('slider').nth(1).press('ArrowRight');
          await expect(form).toHaveAttribute(
            'data-saved-range',
            JSON.stringify([
              ['field[]', '10'],
              ['field[]', mode === 'reject' ? '20' : '21'],
            ]),
          );
          await page.evaluate(() => {
            window.submitSliderChange = false;
          });
        }
        results.push(`${engine} ${renderer} Slider: synchronous submit reads only accepted values`);
      }

      for (const renderer of ['lit', 'react']) {
        for (const { props, reset, proposal, accepts } of [
          { props: {}, proposal: ['b'], accepts: ['b'] },
          {
            props: { multiple: true, defaultValue: ['a'] },
            proposal: ['a', 'b'],
            accepts: ['a', 'b'],
          },
          { props: { value: ['a'] }, proposal: ['b'], accepts: ['a'] },
          { props: { defaultValue: ['a'] }, reset: true, proposal: ['b'], accepts: ['a'] },
        ]) {
          await mount(page, renderer, 'combobox', { required: true, ...props });
          const form = page.locator('#form');
          await form.evaluate((node, reset) => {
            window.recipientProposals = [];
            window.savedRecipients = [];
            window.saveRecipient = (value) => {
              window.recipientProposals.push(value);
              if (reset) node.reset();
              node.requestSubmit();
            };
            node.addEventListener('submit', (event) => {
              event.preventDefault();
              window.savedRecipients.push(new FormData(node).getAll('field'));
            });
          }, reset);
          const input = form.getByRole('combobox', { name: 'Field' });
          await input.fill('Beta');
          await expect(form.getByRole('option', { name: 'Beta' })).toBeVisible();
          await input.press('ArrowDown');
          await expect(input).toHaveAttribute('aria-activedescendant', /.+/);
          await input.press('Enter');
          await expect
            .poll(() => page.evaluate(() => window.recipientProposals))
            .toEqual([proposal]);
          await expect.poll(() => page.evaluate(() => window.savedRecipients)).toEqual([accepts]);
          await expect
            .poll(() => formValue(page))
            .toEqual(accepts.map((value) => ['field', value]));
          await page.evaluate(() => {
            window.saveRecipient = undefined;
          });
        }
        results.push(
          `${engine} ${renderer} Combobox: save accepted choices from the selection callback`,
        );
      }

      // A native reset bubbles inside a shadow tree but never reaches document.
      // Reset must update the visible editor and the next submission without an app handler.
      await mount(page, 'react', 'number-input', { defaultValue: '2' }, true);
      const shadowInput = page.locator(selector('react', 'number-input', 'input'));
      await shadowInput.fill('9');
      await expect.poll(() => formValue(page)).toEqual([['field', '9']]);
      await page.locator('#form').evaluate((form) => {
        form.getRootNode().addEventListener('reset', (event) => event.preventDefault(), {
          once: true,
        });
        form.reset();
      });
      // The helper waits for the browser to apply or cancel the default action.
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
      await expect(shadowInput).toHaveValue('9');
      await expect.poll(() => formValue(page)).toEqual([['field', '9']]);
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(shadowInput).toHaveValue('2');
      await expect.poll(() => formValue(page)).toEqual([['field', '2']]);
      await shadowInput.fill('8');
      await expect.poll(() => formValue(page)).toEqual([['field', '8']]);
      // Move the existing app without a React render. The document form still resets.
      await page.locator('#mount').evaluate((mount) => {
        mount.append(mount.firstElementChild.shadowRoot.firstElementChild);
      });
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(shadowInput).toHaveValue('2');
      await expect.poll(() => formValue(page)).toEqual([['field', '2']]);
      results.push(
        `${engine} React NumberInput: native and cancelled reset inside Shadow DOM and after reparent`,
      );

      for (const renderer of ['lit', 'react']) {
        await mount(page, renderer, 'number-input', { value: '20', min: 0, max: 10 });
        await expect
          .poll(() => page.locator('#form').evaluate((form) => form.checkValidity()))
          .toBe(false);
        await page.evaluate((renderer) => {
          if (renderer === 'lit') window.field.value = '5';
          else window.patchReact({ value: '5' });
        }, renderer);
        await accepted(page, '5');
        await expect
          .poll(() => page.locator('#form').evaluate((form) => form.checkValidity()))
          .toBe(true);

        await mount(page, renderer, 'number-input', { value: '1,5' });
        await expect(page.getByRole('spinbutton', { name: 'Field' })).toHaveValue('1,5');
        assert.equal(await page.locator('#form').evaluate((form) => form.checkValidity()), false);

        await mount(page, renderer, 'number-input', { defaultValue: '2', required: true });
        const form = page.locator('#form');
        await form.evaluate((form) => {
          form.method = 'post';
          form.action = '/save-number';
          const source = document.createElement('label');
          source.textContent = 'Number from supplier';
          source.append(document.createElement('input'));
          form.prepend(source);
          const save = document.createElement('button');
          save.textContent = 'Save number';
          form.append(save);
        });
        const submissions = [];
        const saveRoute = async (route) => {
          assert.equal(route.request().method(), 'POST');
          submissions.push(new URLSearchParams(route.request().postData() ?? '').get('field'));
          await route.fulfill({ status: 204 });
        };
        await page.route('**/save-number', saveRoute);
        try {
          const source = form.getByRole('textbox', { name: 'Number from supplier' });
          const field = form.getByRole('spinbutton', { name: 'Field' });
          const save = form.getByRole('button', { name: 'Save number' });
          const paste = async (text) => {
            await source.fill(text);
            await source.press('ControlOrMeta+a');
            await source.press('ControlOrMeta+c');
            await field.focus();
            await field.press('ControlOrMeta+a');
            await field.press('ControlOrMeta+v');
          };

          await paste('1,5');
          await expect(field).toHaveValue('1,5');
          await save.click();
          await expect(field).toHaveValue('1,5');
          assert.equal(await form.evaluate((form) => form.checkValidity()), false);
          assert.deepEqual(submissions, []);

          await paste('1,500.25');
          await save.click();
          await expect.poll(() => submissions).toEqual(['1500.25']);
          results.push(
            `${engine} ${renderer} NumberInput: save the whole pasted number, not its prefix`,
          );
        } finally {
          await page.unroute('**/save-number', saveRoute);
        }
      }

      for (const family of ['dialog', 'popover']) {
        await mount(page, 'lit', family, { heading: 'Heading', closable: true, modal: true });
        await page.evaluate(() => {
          const trigger = document.createElement('button');
          trigger.type = 'button';
          trigger.slot = 'trigger';
          trigger.textContent = 'Open';
          const body = document.createElement('button');
          body.type = 'button';
          body.slot = 'content';
          body.textContent = 'Body';
          body.id = 'body';
          window.field.append(trigger, body);
        });
        await page.locator('#field > button[slot="trigger"]').click();
        await expect(page.locator('#field dialog')).toHaveAttribute('open', '');
        await page.evaluate(() => {
          const node = document.createElement('input');
          node.slot = 'content';
          node.id = 'late';
          window.field.append(node);
        });
        await expect(page.locator('#late')).toBeVisible();
        assert.equal(
          await page.evaluate(() => document.getElementById('body').parentElement === window.field),
          true,
        );
        await page.locator('#late').focus();
        for (let step = 0; step < 5; step++) {
          await page.keyboard.press('Tab');
          assert.equal(
            await page.locator('#outside').evaluate((button) => button === document.activeElement),
            false,
          );
        }
        await page.keyboard.press('Escape');
        await expect(page.locator('#field dialog')).not.toHaveAttribute('open');
        await page.evaluate(() => {
          const parent = window.field.parentElement;
          window.field.remove();
          parent.append(window.field);
        });
        await expect(page.locator('#body')).toHaveCount(1);
        await page.locator('#field > button[slot="trigger"]').click();
        await expect(page.locator('#field dialog')).toHaveAttribute('open', '');
        await page.keyboard.press('Escape');
        results.push(`${engine} lit ${family}: native modal, dynamic slots, reconnect, focus`);
      }

      for (const renderer of ['lit', 'react'])
        for (const family of ['dialog', 'popover']) {
          await mount(page, renderer, family, { open: false, heading: 'Heading', closable: true });
          if (renderer === 'lit')
            await page.evaluate(() => {
              window.field.innerHTML =
                '<lab-button slot="trigger">Open</lab-button><button type="button" slot="content">Body</button>';
            });
          const trigger = page.getByRole('button', { name: 'Open', exact: true });
          await trigger.click();
          await expect.poll(() => page.evaluate(() => window.requests.at(-1))).toBe(true);
          const panel =
            renderer === 'lit'
              ? page.locator('#field dialog')
              : page.locator(`.lab-${family}-content`);
          if (renderer === 'lit') await expect(panel).not.toHaveAttribute('open');
          else await expect(panel).toBeHidden();
          await page.evaluate((renderer) => {
            if (renderer === 'lit') window.field.open = true;
            else window.patchReact({ open: true });
          }, renderer);
          await expect(panel).toBeVisible();
          if (renderer === 'lit' && family === 'popover') {
            await expect
              .poll(async () => {
                const [anchor, surface] = await Promise.all([
                  trigger.boundingBox(),
                  panel.locator('.content').boundingBox(),
                ]);
                return (
                  !!anchor &&
                  !!surface &&
                  surface.y >= anchor.y + anchor.height - 2 &&
                  surface.y <= anchor.y + anchor.height + 24
                );
              })
              .toBe(true);
          }
          await page.getByRole('button', { name: /^close$/i }).click();
          await expect.poll(() => page.evaluate(() => window.requests.at(-1))).toBe(false);
          await expect(panel).toBeVisible();
          await page.evaluate((renderer) => {
            if (renderer === 'lit') window.field.open = false;
            else window.patchReact({ open: false });
          }, renderer);
          await expect(panel).toBeHidden();
          results.push(
            `${engine} ${renderer} ${family}: controlled open and actual Button trigger`,
          );
        }

      await mount(page, 'lit', 'tooltip', { content: 'Description', openDelay: 0, closeDelay: 50 });
      await page.evaluate(() => {
        window.field.innerHTML = '<button type="button" slot="trigger">Hint</button>';
      });
      const tooltipTrigger = page.getByRole('button', { name: 'Hint', exact: true });
      await tooltipTrigger.hover();
      const tooltip = page.getByRole('tooltip');
      await expect(tooltip).toBeVisible();
      await expect(tooltipTrigger).toHaveAccessibleDescription('Description');
      await page.evaluate(() => {
        const content = document.createElement('span');
        content.slot = 'content';
        content.textContent = 'Updated description';
        window.field.append(content);
      });
      await expect(tooltipTrigger).toHaveAccessibleDescription('Updated description');
      await page.getByText('Updated description', { exact: true }).hover();
      await page.waitForTimeout(80);
      await expect(tooltip).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(tooltip).toBeHidden();
      results.push(`${engine} tooltip: top-layer custom trigger, hoverable content, Escape`);
      for (const renderer of ['lit', 'react']) {
        await page.evaluate((renderer) => window.mountRouteTabs(renderer), renderer);
        const draft = page.getByRole('tab', { name: 'Draft', exact: true });
        const history = page.getByRole('tab', { name: 'History', exact: true });
        const inside = page.getByRole('button', { name: 'History action' });
        const before = page.locator('[data-before]');
        await history.click();
        await expect(history).toHaveAttribute('aria-selected', 'true');
        await inside.focus();
        await page.goBack();
        await expect(draft).toHaveAttribute('aria-selected', 'true');
        await expect(draft).toBeFocused();
        await page.keyboard.press('Tab');
        await expect
          .poll(() =>
            page.getByRole('tabpanel').evaluate((panel) => {
              const focus = panel.getRootNode().activeElement ?? panel.ownerDocument.activeElement;
              return (
                focus === panel ||
                panel.contains(focus) ||
                Array.from(panel.querySelectorAll('slot')).some((slot) =>
                  slot
                    .assignedElements({ flatten: true })
                    .some((element) => element.contains(focus)),
                )
              );
            }),
          )
          .toBe(true);
        await history.click();
        await expect(history).toHaveAttribute('aria-selected', 'true');
        await before.focus();
        await page.goBack();
        await expect(draft).toHaveAttribute('aria-selected', 'true');
        await expect(before).toBeFocused();
        results.push(
          `${engine} ${renderer} tabs: Back keeps keyboard in the current panel without stealing outside focus`,
        );
        if (renderer === 'react') {
          // The app removes the active panel before its route commits the next selection.
          await history.click();
          await expect(history).toHaveAttribute('aria-selected', 'true');
          await inside.focus();
          await inside.press('Delete');
          await expect(history).toHaveCount(0);
          await expect(draft).toHaveAttribute('aria-selected', 'true');
          await expect(draft).toBeFocused();
          results.push(
            `${engine} React tabs: closing the active panel keeps focus through a later route commit`,
          );
        }
      }
      assert.deepEqual(errors, [], `${engine}: browser errors`);
    } finally {
      await browser.close();
    }
  }
  console.info(JSON.stringify({ passed: results.length, results }, null, 2));
} finally {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
}
