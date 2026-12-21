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
const badgeChoice = document.querySelector<HTMLSelectElement>('#badge-brand-choice');
const status = document.querySelector<HTMLElement>('#theme-status');

if (sample && themeChoice && contrastChoice && badgeChoice && status) {
  let scope: ThemeScope | undefined;
  // The hook above must execute before LitElement is evaluated. A dynamic
  // component import keeps that ordering after Vite splits the shared chunks.
  const restore = (accepted: ThemeScope['state']) => {
    if (accepted) {
      themeChoice.value = accepted.theme;
      contrastChoice.checked = accepted.contrast === 'more';
      const pigment = accepted.palette['badge-brand'];
      badgeChoice.value = pigment
        ? `#${pigment.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
        : '';
    }
    status.textContent = 'Тему не удалось изменить. Сохранена предыдущая палитра.';
  };
  const update = () => {
    if (!scope) return;
    const value = badgeChoice.value;
    if (value && !/^#[\da-f]{6}$/i.test(value)) {
      restore(scope.state);
      return;
    }
    const { 'badge-brand': _badgeBrand, ...inherited } = scope.state?.palette ?? {};
    const result = scope.update({
      theme: themeChoice.value as Theme,
      contrast: contrastChoice.checked ? 'more' : 'normal',
      palette: value
        ? {
            ...inherited,
            'badge-brand': [
              Number.parseInt(value.slice(1, 3), 16),
              Number.parseInt(value.slice(3, 5), 16),
              Number.parseInt(value.slice(5, 7), 16),
            ],
          }
        : inherited,
    });
    if (result.ok) status.textContent = 'Тема этой области готова.';
    else restore(result.state);
  };
  const ready = Promise.all([
    import('@labpics/ui-core/button'),
    import('@labpics/ui-core/badge'),
    initializeColors(),
  ]).then(() => {
    scope = createThemeScope(sample);
    update();
  });
  themeChoice.addEventListener('change', update);
  contrastChoice.addEventListener('change', update);
  badgeChoice.addEventListener('change', update);
  ready.catch(() => {
    status.textContent = 'Доступна начальная палитра. Динамическая тема не загрузилась.';
  });
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) scope?.dispose();
  });
}
