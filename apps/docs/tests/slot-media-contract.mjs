import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, webkit } from '@playwright/test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const viteRequire = createRequire(require.resolve('vite/package.json'));
const { build } = await import(pathToFileURL(viteRequire.resolve('esbuild')).href);
const svelteRequire = createRequire(join(root, 'packages/svelte/package.json'));
const { compile } = svelteRequire('svelte/compiler');
const serverDevelopment = process.execArgv.includes('--conditions=development');
const temporary = await mkdtemp(join(tmpdir(), 'labui-slot-media-'));
// A raster fixture makes natural dimensions an independent source-size oracle.
// WebKit 26 reports a CSS-constrained SVG's rendered size here, even without
// components. Keep the strict 640×480 assertion; see chat-media-20261128 evidence.
const src = `data:image/png;base64,${(
  await readFile(join(root, 'apps/docs/tests/fixtures/media-640x480.png'))
).toString('base64')}`;
const image = { src, width: 640, height: 480, alt: 'Source media' };
const imageLiteral = JSON.stringify(image);
const imageHtml = `<img src="${src}" width="640" height="480" alt="Source media">`;
const vueApp = `
import {createSSRApp,h,nextTick} from 'vue';
import {ChatBubble} from '@labpics/ui-vue/chat-bubble';
const App={render:()=>h(ChatBubble,{id:'bubble',kind:'contented-text',text:'Caption'},{media:()=>h('img',${imageLiteral})})};
`;
const solidApp = `
import {createComponent} from 'solid-js';import {Dynamic} from 'solid-js/web';
import {ChatBubble} from '@labpics/ui-solid/chat-bubble';
const App=()=>createComponent(ChatBubble,{id:'bubble',kind:'contented-text',text:'Caption',get children(){return createComponent(Dynamic,{component:'img',slot:'media',...${imageLiteral}})}});
`;
const svelteApp = `<script>
import {ChatBubble} from '@labpics/ui-svelte';const image=${imageLiteral};
</script>
<ChatBubble id="bubble" kind="contented-text" text="Caption">
{#snippet media()}<img {...image} alt="Source media" />{/snippet}
</ChatBubble>`;
const frameworks = {
  vue: {
    server: `${vueApp}\nimport {renderToString} from 'vue/server-renderer';export const html=await renderToString(createSSRApp(App));`,
    client: `${vueApp}\ncreateSSRApp(App).mount('#app');await nextTick();`,
  },
  solid: {
    server: `${solidApp}\nimport {renderToString,generateHydrationScript} from 'solid-js/web';export const html=renderToString(App);export const hydrationScript=generateHydrationScript();`,
    client: `${solidApp}\nimport {hydrate} from 'solid-js/web';hydrate(App,document.getElementById('app'));`,
  },
  svelte: {
    server: `import {render} from 'svelte/server';import App from './Media.svelte';export const html=render(App).body;`,
    client: `import {hydrate,flushSync} from 'svelte';import App from './Media.svelte';hydrate(App,{target:document.getElementById('app')});flushSync();`,
  },
  astro: {
    // This is the public SSR entry called by the generated ChatBubble.astro.
    server: `import {renderChatBubble} from '@labpics/ui-astro/ssr';export const html=renderChatBubble({kind:'contented-text',text:'Caption'},{media:${JSON.stringify(imageHtml)}});`,
    client: "import '@labpics/ui-core/chat-bubble';",
  },
};

const baseConfig = JSON.parse(await readFile(join(root, 'tsconfig.base.json'), 'utf8'));
const sourcePaths = Object.fromEntries(
  Object.entries(baseConfig.compilerOptions.paths).map(([name, paths]) => [
    name,
    paths.map((path) => resolve(root, path)),
  ]),
);
Object.assign(sourcePaths, {
  '@labpics/ui-solid/*': [join(root, 'packages/solid/src/generated/*.ts')],
  '@labpics/ui-svelte': [join(root, 'packages/svelte/src/index.ts')],
  '@labpics/ui-astro/ssr': [join(root, 'packages/astro/src/ssr.ts')],
});
const pages = new Map();
let server;

async function bundle(framework, contents, isServer) {
  const directory = join(root, 'packages', framework);
  return build({
    stdin: { contents, resolveDir: directory, sourcefile: `${framework}.mjs` },
    bundle: true,
    // Package sideEffects describe the emitted graph; this harness reads source.
    ignoreAnnotations: true,
    write: false,
    format: 'esm',
    platform: isServer ? 'node' : 'browser',
    ...(!isServer && {
      outdir: join(temporary, framework),
      entryNames: 'client',
      assetNames: 'assets/[name]-[hash]',
      loader: { '.webp': 'file' },
    }),
    conditions: isServer && !serverDevelopment ? [] : ['development'],
    target: 'es2022',
    tsconfigRaw: { compilerOptions: { ...baseConfig.compilerOptions, paths: sourcePaths } },
    define: {
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true',
    },
    plugins: [
      {
        name: 'native-framework-source',
        setup(builder) {
          builder.onResolve({ filter: /^@lit-labs\/ssr-client\// }, (args) => {
            if (args.pluginData?.hydration) return;
            return builder.resolve(args.path, {
              kind: args.kind,
              resolveDir: join(root, 'packages/astro'),
              pluginData: { hydration: true },
            });
          });
          builder.onResolve({ filter: /Media\.svelte$/ }, () => ({
            path: 'Media.svelte',
            namespace: 'fixture',
          }));
          builder.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents: compile(svelteApp, {
              filename: 'Media.svelte',
              generate: isServer ? 'server' : 'client',
              dev: !isServer || serverDevelopment,
            }).js.code,
            loader: 'js',
            resolveDir: directory,
          }));
          builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => ({
            contents: compile(await readFile(path, 'utf8'), {
              filename: path,
              generate: isServer ? 'server' : 'client',
              dev: !isServer || serverDevelopment,
            }).js.code,
            loader: 'js',
            resolveDir: dirname(path),
          }));
          builder.onResolve({ filter: /^@labpics\/ui-core\/element-ssr$/ }, () => ({
            path: join(root, `packages/core/src/ssr/element${isServer ? '' : '-browser'}.ts`),
          }));
          builder.onResolve({ filter: /^@labpics\/ui-materials\/css$/ }, () => ({
            path: join(root, 'packages/materials/dist/css.js'),
          }));
          // Keep Node's actual framework/Lit runtimes shared. The component and
          // adapter sources remain bundled, so no global rebuild is needed here.
          builder.onResolve({ filter: /^[^./]/ }, async (args) => {
            if (
              !isServer ||
              args.pluginData?.runtime ||
              args.path.startsWith('node:') ||
              args.path.startsWith('@labpics/ui-')
            )
              return;
            const found = await builder.resolve(args.path, {
              kind: args.kind,
              resolveDir: args.resolveDir,
              pluginData: { runtime: true },
            });
            if (found.errors.length) return { errors: found.errors };
            return { path: found.path, external: true };
          });
        },
      },
    ],
  });
}

try {
  for (const [framework, fixture] of Object.entries(frameworks)) {
    const node = await bundle(framework, fixture.server, true);
    const nodeFile = join(temporary, `${framework}.mjs`);
    await writeFile(nodeFile, node.outputFiles[0].contents);
    const rendered = await import(pathToFileURL(nodeFile).href);
    assert.match(rendered.html, /shadowrootmode/);
    const browser = await bundle(
      framework,
      `
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
${fixture.client}
await Promise.all([...document.querySelectorAll('lab-chat-bubble,lab-chat-media')].map(node=>node.updateComplete));
window.hydrated=true;
`,
      false,
    );
    for (const artifact of browser.outputFiles) {
      const path = relative(join(temporary, framework), artifact.path).split(sep).join('/');
      pages.set(`/${framework}/${path}`, artifact.contents);
    }
    assert.ok(pages.has(`/${framework}/client.js`), 'Missing client entry');
    const css = pages.has(`/${framework}/client.css`)
      ? '<link rel="stylesheet" href="./client.css">'
      : '';
    pages.set(
      `/${framework}/`,
      `<!doctype html><html><head><meta charset="utf-8">${rendered.hydrationScript ?? ''}${css}<style>body{margin:16px}#app{width:320px}</style></head><body><div id="app">${rendered.html}</div></body></html>`,
    );
  }

  server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const body = pages.get(pathname);
    if (!body) {
      response.writeHead(404).end();
      return;
    }
    response.setHeader(
      'content-type',
      { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' }[extname(pathname)] ??
        'text/html',
    );
    response.end(body);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const engines = process.env.LABUI_BROWSERS?.split(',') ?? ['chromium', 'webkit'];
  const results = [];
  for (const engine of engines) {
    const browser = await { chromium, webkit }[engine].launch({ headless: true });
    try {
      for (const framework of Object.keys(frameworks)) {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(String(error)));
        page.on('console', (message) => {
          if (
            /hydration|mismatch/i.test(message.text()) &&
            ['warning', 'error'].includes(message.type())
          )
            errors.push(message.text());
        });
        await page.goto(`${origin}/${framework}/`);
        await expect(page.getByRole('img', { name: 'Source media' })).toBeVisible();
        for (const phase of ['ssr', 'hydrated']) {
          if (phase === 'hydrated') {
            await page.addScriptTag({ type: 'module', url: `${origin}/${framework}/client.js` });
            await page.waitForFunction(() => window.hydrated === true);
          }
          const dimensions = await page
            .getByRole('img', { name: 'Source media' })
            .evaluate((image) => {
              const frame = document.getElementById('app').getBoundingClientRect();
              const rect = image.getBoundingClientRect();
              return {
                width: rect.width,
                height: rect.height,
                left: rect.left,
                right: rect.right,
                frameLeft: frame.left,
                frameRight: frame.right,
                natural: [image.naturalWidth, image.naturalHeight],
              };
            });
          assert.deepEqual(dimensions.natural, [640, 480]);
          assert(
            dimensions.width > 100 && dimensions.width <= 320,
            `${framework} ${phase}: ${JSON.stringify(dimensions)}`,
          );
          assert(
            Math.abs(dimensions.height - dimensions.width * 0.75) < 0.1,
            `${framework} ${phase}: distorted aspect ratio`,
          );
          assert(
            dimensions.left >= dimensions.frameLeft && dimensions.right <= dimensions.frameRight,
            `${framework} ${phase}: media overflows its host`,
          );
          results.push(`${engine} ${framework} ${phase}: 640×480 media fits 320px host`);
        }
        assert.deepEqual(errors, [], `${framework}: browser/hydration errors`);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
  console.info(JSON.stringify({ passed: results.length, results }, null, 2));
} finally {
  server?.closeAllConnections();
  if (server) await new Promise((done) => server.close(done));
  await rm(temporary, { recursive: true, force: true });
}
