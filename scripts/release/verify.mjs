import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runPnpm, writePackedConsumerProject } from '../packages/consumer.mjs';
import { repositoryRoot, workspacePackages } from '../packages/workspace.mjs';
import { archiveManifest, integrity, loadRelease, releaseOptions } from './artifacts.mjs';

const directory = resolve(releaseOptions().dir);
const release = await loadRelease(directory);
const consumers = await mkdtemp(join(tmpdir(), 'labui-public-consumers-'));
const litConsumer = join(consumers, 'lit');
const rendererConsumer = join(consumers, 'renderers');
const manifests = release.packages.map((record) =>
  archiveManifest(join(directory, record.archive)),
);
const byName = new Map(manifests.map((manifest) => [manifest.name, manifest]));
const umbrella = byName.get('@labpics/ui');
assert(umbrella, 'The release must contain @labpics/ui');
const sources = await workspacePackages();
const rootManifest = JSON.parse(await readFile(join(repositoryRoot, 'package.json'), 'utf8'));
const sourceByName = new Map(sources.map(({ manifest }) => [manifest.name, manifest]));
const tools = {
  typescript: rootManifest.devDependencies.typescript,
  esbuild: sourceByName.get('@labpics/ui-astro').devDependencies.esbuild,
};
const overrides = Object.fromEntries(
  release.packages.map((record) => [record.name, `file:${join(directory, record.archive)}`]),
);
const litDependencies = { ...tools, '@labpics/ui': overrides['@labpics/ui'] };
const node = (consumer, contents) =>
  execFileSync(process.execPath, ['--input-type=module', '-e', contents], {
    cwd: consumer,
    encoding: 'utf8',
    stdio: 'pipe',
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, NODE_PATH: '', NODE_OPTIONS: '' },
  });
const install = async (consumer, dependencies, { noHoist } = {}) => {
  // An override is an explicit package-manager request. Do not introduce an
  // absent optional renderer merely because its archive is available to tests.
  const required = new Set();
  const visit = (name) => {
    if (required.has(name) || !byName.has(name)) return;
    required.add(name);
    const manifest = byName.get(name);
    for (const dependency of Object.keys({
      ...manifest.dependencies,
      ...manifest.optionalDependencies,
    }))
      visit(dependency);
    for (const dependency of Object.keys(manifest.peerDependencies ?? {}))
      if (!manifest.peerDependenciesMeta?.[dependency]?.optional) visit(dependency);
  };
  for (const name of Object.keys(dependencies)) visit(name);
  // Each scenario has one immutable manifest/override set and its own lockfile.
  // CI's frozen-lockfile default must never see a different scenario's install.
  await mkdir(consumer);
  await writePackedConsumerProject(consumer, {
    name: 'labui-public-consumer',
    dependencies,
    noHoist,
    autoInstallPeers: false,
    overrides: Object.fromEntries(Object.entries(overrides).filter(([name]) => required.has(name))),
  });
  runPnpm(['install', '--ignore-scripts', '--prefer-offline'], consumer);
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
      include: ['*.mts', '*.cts'],
    }),
  );
};

try {
  await install(litConsumer, litDependencies);
  const frameworkNames = new Set([
    'react',
    'react-dom',
    'vue',
    'solid-js',
    'svelte',
    'astro',
    ...Object.keys(umbrella.peerDependencies ?? {}),
  ]);
  const inspectDependencies = (entry, path = ['consumer']) => {
    for (const field of ['dependencies', 'optionalDependencies', 'devDependencies'])
      for (const [name, dependency] of Object.entries(entry[field] ?? {})) {
        const dependencyPath = [...path, name];
        assert(
          !frameworkNames.has(name),
          `Lit-only installation contains ${dependencyPath.join(' → ')}`,
        );
        inspectDependencies(dependency, dependencyPath);
      }
  };
  for (const entry of JSON.parse(runPnpm(['list', '--depth', 'Infinity', '--json'], litConsumer)))
    inspectDependencies(entry);
  node(
    litConsumer,
    `
    import assert from 'node:assert/strict';import {createRequire} from 'node:module';
    const require=createRequire(import.meta.url);
    for(const name of ['react','react-dom','vue','solid-js','svelte','astro'])
      assert.throws(()=>require.resolve(name),{code:'MODULE_NOT_FOUND'},name+' must remain optional');
    const esm=await import('@labpics/ui');const cjs=require('@labpics/ui');
    assert.equal(typeof esm.setTheme,'function');assert.equal(typeof cjs.setTheme,'function');
    assert.equal(esm.setTheme,cjs.setTheme,'ESM and CJS must share their implementation');
    assert.equal((await import('@labpics/ui/button')).LabButton,(await import('@labpics/ui/lit/button')).LabButton);
    assert.equal(require('@labpics/ui/button').LabButton,require('@labpics/ui/lit/button').LabButton);
    assert.equal((await import('@labpics/ui/button')).LabButton,require('@labpics/ui/button').LabButton,'Element constructor identity');
  `,
  );
  const baseTypes = `
import {setTheme,type Theme} from '@labpics/ui';
import type {LabButton} from '@labpics/ui/lit/button';
const theme:Theme='dark';setTheme(document.documentElement,theme);
const button:LabButton=document.createElement('lab-button');button.size='m';button.htmlType='submit';
// @ts-expect-error the published control size is a closed union
button.size='giant';
// @ts-expect-error the published theme is a closed union
const invalid:Theme='solarized';void invalid;
`;
  for (const extension of ['mts', 'cts'])
    await writeFile(join(litConsumer, `base.${extension}`), baseTypes);
  runPnpm(['exec', 'tsc'], litConsumer);
  await writeFile(
    join(litConsumer, 'client.js'),
    `import '@labpics/ui/styles.css';import '@labpics/ui/button';import {setTheme} from '@labpics/ui';setTheme(document.documentElement,'light');document.body.append(document.createElement('lab-button'));`,
  );
  node(
    litConsumer,
    `
    import assert from 'node:assert/strict';import {build} from 'esbuild';import {basename} from 'node:path';
    const {metafile:{inputs,outputs},outputFiles}=await build({
      entryPoints:{client:'./client.js',avatar:'@labpics/ui/avatar',ssr:'@labpics/ui/avatar.css'},
      bundle:true,minify:true,format:'esm',outdir:'web',metafile:true,write:false,
      loader:{'.woff2':'file','.png':'file','.svg':'file','.webp':'file'},
    });
    assert(!Object.keys(inputs).some(path=>/[/\\\\](?:react|react-dom)[/\\\\]/.test(path)),'Lit bundle includes React');
    assert(!Object.keys(inputs).some(path=>/[/\\\\]@lit-labs[/\\\\]ssr-client[/\\\\]/.test(path)),'Lit bundle includes Astro hydration');
    const contents=name=>outputFiles.find(file=>basename(file.path)===name).text;
    const js=contents('client.js');
    assert.match(js,/customElements/);
    assert.match(js,/lab-button/);
    const css=contents('client.css');
    for(const marker of ['--lab-bg-primary','--lab-font-family','@font-face'])assert(css.includes(marker),marker);
    const assets=(entry,ext)=>new Set(outputs['web/'+entry+'.css'].imports
      .map(item=>item.path).filter(path=>path.endsWith(ext)));
    assert(assets('client','.woff2').size>0,'Font assets missing');
    const textures=assets('avatar','.webp');
    assert(textures.size>0 && assets('client','.webp').isDisjointFrom(textures),'Avatar textures must be scoped to Avatar');
    assert.deepEqual(assets('ssr','.webp'),textures,'Avatar SSR and browser textures differ');
  `,
  );
  console.info('Lit-only archive consumer passed ESM/CJS, strict types, CSS and assets.');

  // Every renderer is an explicit dependency; tested framework peers come from
  // its manifest, while all LabUI dependencies remain on the archive overrides.
  const rendererDependencies = { ...tools };
  for (const manifest of manifests) {
    rendererDependencies[manifest.name] = overrides[manifest.name];
    for (const name of Object.keys(manifest.peerDependencies ?? {})) {
      if (byName.has(name)) continue;
      const version = sourceByName.get(manifest.name)?.devDependencies?.[name];
      assert(version, `${manifest.name}: missing tested peer version for ${name}`);
      assert(
        !rendererDependencies[name] || rendererDependencies[name] === version,
        `Conflicting peer versions: ${name}`,
      );
      rendererDependencies[name] = version;
      const types = `@types/${name}`;
      const typesVersion = sourceByName.get(manifest.name)?.devDependencies?.[types];
      if (typesVersion) rendererDependencies[types] = typesVersion;
    }
  }
  rendererDependencies['svelte-check'] =
    sourceByName.get('@labpics/ui-svelte').devDependencies['svelte-check'];
  await install(rendererConsumer, rendererDependencies);
  const astroConsumer = join(consumers, 'astro');
  await install(
    astroConsumer,
    {
      '@labpics/ui': overrides['@labpics/ui'],
      '@labpics/ui-astro': overrides['@labpics/ui-astro'],
      astro: rendererDependencies.astro,
      '@lit-labs/ssr': rendererDependencies['@lit-labs/ssr'],
    },
    { noHoist: true },
  );
  const pages = join(astroConsumer, 'src/pages');
  await mkdir(pages, { recursive: true });
  for (const [page, entry] of [
    ['index', '@labpics/ui/astro/Button.astro'],
    ['adapter', '@labpics/ui-astro/Button.astro'],
  ]) {
    await writeFile(
      join(pages, `${page}.astro`),
      `---\nimport Button from '${entry}';\n---\n<Button>Packed Astro action</Button>\n`,
    );
  }
  runPnpm(['exec', 'astro', 'build'], astroConsumer);
  for (const page of ['dist/index.html', 'dist/adapter/index.html']) {
    const html = await readFile(join(astroConsumer, page), 'utf8');
    assert.match(html, /shadowrootmode="open"/);
    assert.match(html, /Packed Astro action/);
  }
  console.info('Umbrella and direct Astro imports build without hoisting.');

  const components = release.components;
  node(
    rendererConsumer,
    `
    import assert from 'node:assert/strict';import {createRequire} from 'node:module';
    const require=createRequire(import.meta.url);const components=${JSON.stringify(components)};
    for(const {subpath,reactExport} of components){
      for(const prefix of ['lit','react','vue','solid']){
        const specifier='@labpics/ui/'+prefix+'/'+subpath;
        const esm=await import(specifier);const cjs=require(specifier);
        assert(Object.keys(esm).length>0,specifier);assert(Object.keys(cjs).length>0,specifier);
        for(const key of Object.keys(esm))assert.equal(esm[key],cjs[key],specifier+' ESM/CJS identity: '+key);
        if(prefix==='react'){assert(esm[reactExport],specifier);assert(cjs[reactExport],specifier);}
      }
      require.resolve('@labpics/ui/astro/'+reactExport+'.astro');
    }
    assert.equal((await import('@labpics/ui/react/button')).Button,(await import('@labpics/ui-react/button')).Button);
    assert.equal(require('@labpics/ui/react/button').Button,require('@labpics/ui-react/button').Button);
    for(const prefix of ['vue','solid','svelte','astro']){
      const specifier='@labpics/ui/'+prefix+'/ssr';
      const esm=await import(specifier);
      const entries=prefix==='svelte'?[esm]:[esm,require(specifier)];
      for(const ssr of entries){
        assert.equal(ssr.renderButton,esm.renderButton,specifier+' ESM/CJS identity');
        const html=ssr.renderButton({type:'accent',htmlType:'button'},{default:'Packed action'});
        assert.match(html,/Packed action/);assert.match(html,/shadowrootmode/);
      }
    }
    const litEsm=await import('@labpics/ui/lit/ssr');
    for(const ssr of [litEsm,require('@labpics/ui/lit/ssr')]){
      assert.equal(ssr.renderToString,litEsm.renderToString,'Lit SSR ESM/CJS identity');
      const html=ssr.renderToString(ssr.html\`<lab-button>Packed Lit action</lab-button>\`);
      assert.match(html,/Packed Lit action/);assert.match(html,/shadowrootmode/);
    }
    const {createElement}=await import('react');const {renderToString}=await import('react-dom/server');
    const {createSSRApp,h}=await import('vue');
    const {renderToString:renderVue}=await import('vue/server-renderer');
    for(const [kind,load] of [['ESM',name=>import(name)],['CJS',require]]){
      for(const name of ['@labpics/ui/react/button','@labpics/ui-react']){
        const {Button}=await load(name);
        const html=renderToString(createElement(Button,{ref:null},'Packed action'));
        assert(html.includes('<button ') && html.includes('Packed action'),name+' '+kind+' did not render a labelled button');
      }
      const {Button}=await load('@labpics/ui-vue');
      const html=await renderVue(createSSRApp({render:()=>h(Button,null,()=>'Packed action')}));
      assert(html.includes('<lab-button ') && html.includes('shadowrootmode') && html.includes('Packed action'),
        '@labpics/ui-vue '+kind+' did not render a labelled button with its shadow tree');
    }
  `,
  );
  const rendererTypes = `
import {createElement,createRef} from 'react';
import {Button,type ButtonProps} from '@labpics/ui/react/button';
import {AlertDialog,type AlertDialogProps} from '@labpics/ui/react/alert-dialog';
import * as Vue from '@labpics/ui/vue';import * as Solid from '@labpics/ui/solid';
createElement(Button,{type:'accent',size:'m',ref:createRef<HTMLButtonElement>()},'Save');
const props:ButtonProps={size:'s',htmlType:'submit'};void props;void Vue.Button;void Solid.Button;
createElement(AlertDialog,{heading:'Delete?',description:'Cannot be undone',modal:true});
// @ts-expect-error an alert decision cannot opt out of native modality
const nonmodalAlert:AlertDialogProps={modal:false};void nonmodalAlert;
// @ts-expect-error the renderer retains the component's closed size union
const invalid:ButtonProps={size:'giant'};void invalid;
// @ts-expect-error the public ref belongs to the native button
createElement(Button,{ref:createRef<HTMLDivElement>()});
`;
  for (const extension of ['mts', 'cts'])
    await writeFile(join(rendererConsumer, `renderers.${extension}`), rendererTypes);
  await writeFile(
    join(rendererConsumer, 'esm-only.mts'),
    `import {renderButton} from '@labpics/ui/svelte/ssr';import {createThemeScope} from '@labpics/ui/colors/runtime';renderButton({size:'m'});void createThemeScope;\n// @ts-expect-error SSR retains the component's closed size union\nrenderButton({size:'giant'});`,
  );
  runPnpm(['exec', 'tsc'], rendererConsumer);
  // Svelte's language service resolves .svelte component declarations. An
  // ambient *.svelte shim would erase their props and make the negative test useless.
  await writeFile(
    join(rendererConsumer, 'Consumer.svelte'),
    `<script lang="ts">\nimport {Button} from '@labpics/ui/svelte';import type {ComponentProps} from 'svelte';\nconst props:ComponentProps<typeof Button>={size:'m',htmlType:'submit'};\n// @ts-expect-error the Svelte component retains its actual property types\nconst invalid:ComponentProps<typeof Button>={size:'giant'};void invalid;\n</script>\n<Button {...props}>Packed Svelte action</Button>`,
  );
  await writeFile(
    join(rendererConsumer, 'tsconfig.svelte.json'),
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
      include: ['Consumer.svelte'],
    }),
  );
  runPnpm(['exec', 'svelte-check', '--tsconfig', 'tsconfig.svelte.json'], rendererConsumer);
  // Publish accepts precisely this archive set, after installed-consumer validation.
  await writeFile(
    join(directory, 'verified.json'),
    `${JSON.stringify({ schemaVersion: 1, releaseIntegrity: await integrity(join(directory, 'release.json')), packages: release.packages.map(({ name, version, integrity }) => ({ name, version, integrity })) }, null, 2)}\n`,
  );
  console.info(
    `Verified installed @labpics/ui: ${components.length} component entries, ESM/CJS, strict declarations, refs, renderer SSR, Lit-only dependency isolation and CSS assets.`,
  );
} finally {
  await rm(consumers, { recursive: true, force: true });
}
