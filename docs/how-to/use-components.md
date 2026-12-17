# Подключение компонентов

## Установить Web SDK

Откройте [Web SDK и скопируйте готовую команду установки](https://github.com/Labpics-Team/labui/releases/tag/web-sdk-65cd63ac).
Выполните её в корне приложения на Node.js 22.19 или новее. GitHub-аккаунт
и ручное скачивание архивов не нужны. Сохраните `package.json` и `package-lock.json`: `npm ci` скачает те же архивы
с проверкой целостности.

Для приложения с фреймворком возьмите на той же странице его команду установки.
После подключения [общих стилей](#подключить-стили) импортируйте компонент:

| Приложение | Импорт кнопки |
| --- | --- |
| HTML и JavaScript | `import '@labpics/ui/button';` |
| React | `import { Button } from '@labpics/ui/react/button';` |
| Vue | `import { Button } from '@labpics/ui/vue/button';` |
| Solid | `import { Button } from '@labpics/ui/solid/button';` |
| Svelte | `import { Button } from '@labpics/ui/svelte';` |
| Astro | `import Button from '@labpics/ui/astro/Button.astro';` |

Для Astro и других случаев [серверной отрисовки Web Components](../reference/framework-ssr.md)
установите ещё `@lit-labs/ssr`.

## Подключить стили

Подключите `@labpics/ui/styles.css` один раз в приложении со сборщиком CSS.
Чтобы кнопка выглядела как в примере Lab UI, импортируйте компонент
и задайте тему на обёртке:

```ts
import '@labpics/ui/styles.css';
import '@labpics/ui/button';
```

```html
<div data-theme="light">
  <lab-button type="neutral">Сохранить</lab-button>
</div>
```

Для тёмного оформления замените `light` на `dark`. Гарнитура Geist применяется
внутри этой области. Без `data-theme` цвета следуют системной теме, а кнопка
наследует шрифт приложения.

## Использовать Web Component

Зарегистрируйте нужные элементы в клиентском модуле:

```ts
import '@labpics/ui/input';
import '@labpics/ui/button';
```

```html
<form id="profile" data-theme="light">
  <lab-input label="Имя" name="name" required></lab-input>
  <lab-button type="accent" html-type="submit" name="action" value="save">Сохранить</lab-button>
  <lab-button kind="ghost" html-type="reset">Сбросить</lab-button>
</form>
```

Введите имя и нажмите Enter или «Сохранить». Пустое поле не пройдёт проверку.
В обработчике `submit` вызовите `event.preventDefault()`, если сохраняете данные
сами. `new FormData(event.currentTarget, event.submitter)` включит имя и
`action=save`. «Сбросить» вернёт исходное значение поля.

`type` задаёт смысл кнопки, `kind` — оформление, `size` — размер.
Действие в форме задаёт `html-type`: `button`, `submit` или `reset`.
Чтобы связать кнопку с формой снаружи, передайте её `id` в атрибут `form`.
Кнопке без видимого текста нужен `aria-label`. `disabled`, `loading` и
`fieldset[disabled]` блокируют действие. [Как поля участвуют в форме](../reference/machine-fields.md#html-формы).

## Использовать React

В React 18+ с `react-dom` вместо `lab-button` используйте `Button` внутри
`<form data-theme="light">`. Он выводит нативный `<button>`:

```tsx
import { Button } from '@labpics/ui/react/button';

export function SaveAction() {
  return <Button type="accent" htmlType="submit">Сохранить</Button>;
}
```

Для отдельного действия используйте `onClick` в клиентском компоненте.

## Выбрать тему и материал

Чтобы добавить фон форме из примера, дайте ей классы `lab-material lab-material--soft`.
Тему и материал можно менять независимо:

```ts
import { setMaterial, setTheme } from '@labpics/ui';

const form = document.getElementById('profile');
if (form) {
  setTheme(form, 'dark');
  setMaterial(form, 'acrylic');
}
```

Для Glass, Acrylic и краевого размытия один раз после появления DOM вызовите:

```ts
import { mountMaterialRuntime } from '@labpics/ui/materials';

const disposeMaterials = mountMaterialRuntime();
```

При удалении приложения вызовите `disposeMaterials()`. Для своего ShadowRoot
подключите в нём `@labpics/ui/materials/material.css` и передайте корень в
`mountMaterialRuntime(root)`. Поверхность `lab-material` берёт материал
из ближайшей области `data-material`. Для краевого размытия есть `data-veil`.
[Как работают темы и материалы](../reference/theme-materials.md).

## Показать стили до загрузки JavaScript

При серверной отрисовке загрузите общие стили вместе с HTML. На странице
с React Card (даже без изображения) или Lit Card с `slot="media"` подключите
`@labpics/ui/card.css`, с React Chip — `@labpics/ui/chip.css`.
В отдельном ShadowRoot подключите стили слотов Card внутри корня.
Так размеры, отступы и стык изображения не изменятся при запуске JavaScript.
