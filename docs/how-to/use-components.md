# Подключение компонентов

## Установить Web SDK

В [выпусках Web SDK](https://github.com/Labpics-Team/labui/releases?q=web-sdk)
откройте **Assets** одного выпуска `web-sdk-*`. Версии пакетов внутри выпуска
могут различаться. Выберите семь архивов `labpics-<имя>-<версия>.tgz`:
`ui`, `fonts`, `ui-core`, `ui-colors`, `ui-tokens`, `ui-materials` и `ui-shadow`.
Комплект только для Core не включает `@labpics/ui` и шрифты.

Если используете привязку, добавьте только её архив из того же выпуска.

| Приложение | Дополнительный архив | Как импортировать кнопку |
| --- | --- | --- |
| HTML + JS | Не нужен | `import '@labpics/ui/button';` |
| React | `ui-react` | `import { Button } from '@labpics/ui/react/button';` |
| Vue | `ui-vue` | `import { Button } from '@labpics/ui/vue/button';` |
| Solid | `ui-solid` | `import { Button } from '@labpics/ui/solid/button';` |
| Svelte | `ui-svelte` | `import { Button } from '@labpics/ui/svelte';` |
| Astro | `ui-astro` | `import Button from '@labpics/ui/astro/Button.astro';` |

Скопируйте ссылки на выбранные архивы прямо из Assets, до перенаправления
на временные адреса. В корне приложения передайте их через пробел одной
команде `npm install`. Сохраните `package.json` и `package-lock.json`:
на чистой машине `npm ci` скачает те же архивы сам.

Если архивы уже скачаны, положите только их в `labui` рядом с `package.json`.
Выполните `npm install ./labui/*.tgz` (PowerShell:
`npm install (Get-ChildItem ./labui/*.tgz).FullName`). В этом случае npm сохранит
пути `file:labui/…`, и для установки без кэша потребуется и сама папка.

Для Astro и других случаев [серверной отрисовки Web Components](../reference/framework-ssr.md)
установите ещё `@lit-labs/ssr`.

## Подключить стили

В приложении со сборщиком, который понимает CSS-импорты, подключите один раз:

```ts
import '@labpics/ui/styles.css';
```

Так загружаются общие стили и шрифты. Чтобы применить Geist только к форме,
укажите `data-theme="light"` или `data-theme="dark"` на ней. Без явной темы
цвета следуют системе, а текст наследует шрифт приложения.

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
