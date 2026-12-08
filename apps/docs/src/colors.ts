import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import {
  type Theme,
  type ThemeScope,
  createThemeScope,
  initializeColors,
} from '@labpics/ui-colors/runtime';

const sample = document.querySelector<HTMLElement>('#theme-sample');
const themeChoice = document.querySelector<HTMLSelectElement>('#theme-choice');
const contrastChoice = document.querySelector<HTMLInputElement>('#contrast-choice');
const badgeBrandChoice = document.querySelector<HTMLSelectElement>('#badge-brand-choice');
const status = document.querySelector<HTMLElement>('#theme-status');

if (sample && themeChoice && contrastChoice && badgeBrandChoice && status) {
  let scope: ThemeScope | undefined;
  let active = true;
  let revision = 0;
  // The hook above must execute before LitElement is evaluated. A dynamic
  // component import keeps that ordering after Vite splits the shared chunks.
  const ready = Promise.all([
    import('@labpics/ui-core/button'),
    import('@labpics/ui-core/badge'),
    initializeColors(),
  ]).then(() => {
    if (!active) return;
    scope = createThemeScope(sample);
    return update();
  });
  async function update() {
    if (!scope || !themeChoice || !contrastChoice || !badgeBrandChoice || !status) return;
    const request = ++revision;
    const result = await scope.update({
      theme: themeChoice.value as Theme,
      contrast: contrastChoice.checked ? 'more' : 'normal',
      badgeBrand: badgeBrandChoice.value || null,
    });
    if (!active || request !== revision) return;
    if (!result.ok) {
      themeChoice.value = result.state?.theme ?? 'light';
      contrastChoice.checked = result.state?.contrast === 'more';
      badgeBrandChoice.value = result.state?.badgeBrand ?? '';
    }
    status.textContent = result.ok
      ? 'Тема этой области готова.'
      : 'Тему не удалось изменить. Сохранена предыдущая палитра.';
  }
  themeChoice.addEventListener('change', update);
  contrastChoice.addEventListener('change', update);
  badgeBrandChoice.addEventListener('change', update);
  ready.catch(() => {
    if (active)
      status.textContent = 'Доступна начальная палитра. Динамическая тема не загрузилась.';
  });
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      active = false;
      scope?.dispose();
    }
  });
}
