import '@labpics/ui-core/dialog';
import '@labpics/ui-core/button';
import { type OverlayKind, materialProfile, mountMaterialRuntime } from '@labpics/ui-materials';
import { Button } from '@labpics/ui-react/button';
import { Dialog } from '@labpics/ui-react/dialog';
import { createRoot } from 'react-dom/client';
import sourceImage from './assets/card-source.png';
import { wireThemeSwitch } from './theme-switch.js';

wireThemeSwitch();
const examples = document.querySelector('#layer-examples');
if (!examples) throw new Error('Missing overlay examples');
for (const [name, recipe] of Object.entries(materialProfile.overlays)) {
  const article = document.createElement('article');
  article.className = 'layer-example';
  const title = document.createElement('h2');
  title.textContent = name[0]?.toUpperCase() + name.slice(1);
  const description = document.createElement('p');
  description.textContent =
    'radius' in recipe
      ? `Равномерный blur ${recipe.radius}, шум 0,04`
      : 'Прогрессивный blur 0→24, шум 0,06';
  const scene = document.createElement('div');
  scene.className = 'layer-scene';
  const image = document.createElement('img');
  image.src = sourceImage;
  image.alt = '';
  image.width = 628;
  image.height = 400;
  const overlay = document.createElement('div');
  overlay.dataset.overlay = name as OverlayKind;
  overlay.setAttribute('aria-hidden', 'true');
  scene.append(image, overlay);
  article.append(title, description, scene);
  examples.append(article);
}
const dispose = mountMaterialRuntime(examples);
document.querySelector<HTMLInputElement>('#contrast-more')?.addEventListener('change', (event) => {
  document.documentElement.dataset.contrast = (event.target as HTMLInputElement).checked
    ? 'more'
    : 'normal';
});
const root = document.querySelector('#react-dialog');
if (!root) throw new Error('Missing React Dialog mount');
createRoot(root).render(
  <Dialog
    heading="Настройки проекта"
    description="Изменения применятся к текущему рабочему пространству."
    trigger={({ props, ref }) => (
      <Button {...props} ref={ref}>
        Открыть React Dialog
      </Button>
    )}
    content={<p>Передний план остаётся читаемым поверх авторского слоя Base.</p>}
  />,
);
window.addEventListener('pagehide', dispose, { once: true });
