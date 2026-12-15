# @labpics/ui

Публичный вход Lab UI. Web Components, тема, материалы, шрифты и отдельные привязки фреймворков используют общий каталог и контракт.

Для Node-приложений поддерживаются Node.js 22.19+ и TypeScript 5.8+ с `NodeNext`. CJS-входы загружают ту же ESM-реализацию через штатный `require(ESM)`; классы и их типы сохраняют общую идентичность.

## Web Components

```ts
import '@labpics/ui/styles.css';
import '@labpics/ui/button';
import { setTheme } from '@labpics/ui';

setTheme(document.documentElement, 'light');
const button = document.createElement('lab-button');
button.type = 'accent';
button.textContent = 'Сохранить';
document.body.append(button);
```

`styles.css` подключает авторские цвета, Geist / Geist Mono, геометрию, движение, тему, тени и материалы. Относительные ссылки на шрифты и изображения остаются внутри опубликованного пакета. Используйте сборщик с поддержкой CSS-импортов, например Vite.

`@labpics/ui/button` и `@labpics/ui/lit/button` регистрируют один и тот же `lab-button`. Вход `@labpics/ui` предоставляет общие типы и API темы; компоненты подключаются явно.

## React

Скачайте `@labpics/ui-react` из того же выпуска GitHub Releases и
[установите вместе с Web SDK](https://github.com/Labpics-Team/labui/blob/main/docs/how-to/use-components.md).

```tsx
import '@labpics/ui/styles.css';
import { Button } from '@labpics/ui/react/button';

export function Save() {
  return <Button type="accent" onClick={() => console.log('save')}>Сохранить</Button>;
}
```

Компоненты являются прямыми реэкспортами renderer-пакетов: native refs, типы свойств и события не оборачиваются дополнительным компонентом. Входы React сохраняют директиву `use client`.

## Другие привязки

| Renderer | Дополнительный пакет | Импорт |
| --- | --- | --- |
| Vue | `@labpics/ui-vue` + `vue` | `@labpics/ui/vue/button` |
| Solid | `@labpics/ui-solid` + `solid-js` | `@labpics/ui/solid/button` |
| Svelte | `@labpics/ui-svelte` + `svelte` | `{ Button } from '@labpics/ui/svelte'` |
| Astro | `@labpics/ui-astro` + `astro` | `@labpics/ui/astro/Button.astro` |

Renderer-пакеты являются optional peers. Базовая установка не устанавливает React, Vue, Svelte, Solid или Astro. Обычная установка выбранного renderer устанавливает его обязательные framework peers по правилам package manager.

`@labpics/ui/ssr` предоставляет Lit SSR. Привязки имеют `@labpics/ui/vue/ssr`, `/solid/ssr`, `/svelte/ssr`, `/astro/ssr`; для серверного рендеринга Web Components установите `@lit-labs/ssr`. Lit hydration support должен загружаться до компонентов, как описано в документации Lab UI.

## Отдельные основания

При собственном подключении стилей доступны `@labpics/ui/fonts/fonts.css`, `/colors/contract.css`, `/tokens/tokens.css`, `/tokens/motion.css`, `/theme.css`, `/shadow/shadow.css`, `/materials/material.css`.

Runtime материалов доступен через `@labpics/ui/materials`, темы Colors — через `@labpics/ui/colors/runtime`. Основные Web Component и React/Vue/Solid входы имеют отдельные ESM/CJS-файлы и декларации. Svelte и Colors runtime сохраняют ESM-контракт своих пакетов; Astro-компоненты требуют компилятор Astro.

## Источники и лицензии

[Исходники и документация](https://github.com/Labpics-Team/labui), [Lab UI v2.1](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1).

Код — MIT. Шрифты — SIL OFL 1.1; лицензии и уведомления об авторских правах находятся в `dist/fonts/`.
