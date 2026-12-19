# @labpics/ui

Компоненты и темы Lab UI для веб-приложений.
[Установить SDK и выбрать импорт для HTML, React, Vue, Solid, Svelte или Astro](https://github.com/Labpics-Team/labui/blob/main/docs/how-to/use-components.md).

## Кнопка в приложении

Сборщик должен поддерживать CSS-импорты. Подключите общие стили один раз,
а компоненты по мере необходимости:

```ts
import '@labpics/ui/styles.css';
import '@labpics/ui/button';
```

```html
<section data-theme="light">
  <lab-button type="accent">Сохранить</lab-button>
</section>
```

Тема применяет цвета и шрифт только внутри секции. Без неё кнопка наследует
шрифт приложения. [Сравнить варианты в локальном каталоге](https://github.com/Labpics-Team/labui/blob/main/docs/tutorials/catalogue.md).

## Что подключать отдельно

- `@labpics/ui` даёт типы и управление темой. `@labpics/ui/button` и
  `@labpics/ui/lit/button` регистрируют один и тот же `lab-button`.
- К базовой установке добавьте пакет своего фреймворка. С `@labpics/ui-react`
  доступен `import { Button } from '@labpics/ui/react/button';`.
- `@labpics/ui/ssr` рендерит Web Components на сервере.
  [Серверный HTML и гидратация](https://github.com/Labpics-Team/labui/blob/main/docs/reference/framework-ssr.md).
- `@labpics/ui/materials` даёт API эффектов для поверхностей,
  `@labpics/ui/colors/runtime` управляет цветами.
  [Темы и материалы](https://github.com/Labpics-Team/labui/blob/main/docs/reference/theme-materials.md).

Отдельные стили перечислены в [поле `exports`](https://github.com/Labpics-Team/labui/blob/main/packages/ui/package.json).
Для приложений на Node.js: [версии и настройки TypeScript](https://github.com/Labpics-Team/labui/blob/main/docs/how-to/release-npm.md#форматы-и-поддерживаемый-toolchain).

[Исходники](https://github.com/Labpics-Team/labui) ·
[Макет Figma](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1)

Код — MIT. Шрифты — SIL OFL 1.1; лицензии в `dist/fonts/`.
