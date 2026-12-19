import '../foundation.css';
import { mountMaterialRuntime } from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';

const geometry = `body{margin:24px;color:var(--lab-label-primary);background:var(--lab-bg-primary);font-family:var(--lab-font-family)}
main{display:grid;grid-template-columns:repeat(2,320px);gap:24px}.region{position:relative;width:320px;height:240px;overflow:hidden;background:repeating-linear-gradient(90deg,#111 0 8px,#eee 8px 16px)}
.region>[data-overlay]{position:absolute;inset:0}#shadow-host{margin-top:24px}#underlying{position:fixed;right:24px;bottom:24px;width:180px;height:56px}#click-layer{position:fixed;right:24px;bottom:24px;width:180px;height:56px}#clicks,#ready{display:block}`;
const style = document.createElement('style');
style.textContent = `${materialCss}\n${geometry}`;
document.head.append(style);
const main = document.querySelector('#cases');
if (!main) throw new Error('Missing overlay fixture');
for (const name of ['base', 'soft', 'strong', 'ghost']) {
  const region = document.createElement('div');
  region.className = 'region';
  region.dataset.testid = name;
  const overlay = document.createElement('div');
  overlay.dataset.overlay = name;
  overlay.setAttribute('aria-hidden', 'true');
  region.append(overlay);
  main.append(region);
}
const host = document.querySelector('#shadow-host');
if (!host) throw new Error('Missing shadow fixture');
const shadow = host.attachShadow({ mode: 'open' });
shadow.innerHTML = `<style>${materialCss}\n${geometry}</style><div class="region" data-testid="shadow-base"><div data-overlay="base" aria-hidden="true"></div></div>`;
const dispose = mountMaterialRuntime(document);
const disposeShadow = mountMaterialRuntime(shadow);
let clicks = 0;
document.querySelector('#underlying')?.addEventListener('click', () => {
  const output = document.querySelector('#clicks');
  if (output) output.textContent = String(++clicks);
});
Object.assign(window, { overlayFixture: { dispose, disposeShadow, mount: mountMaterialRuntime } });
const ready = document.querySelector('#ready');
if (ready) ready.textContent = 'ready';
