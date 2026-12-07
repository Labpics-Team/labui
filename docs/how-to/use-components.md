# Подключение компонентов

Публичный вход — `@labpics/ui`. Веб-приложению нужен сборщик с поддержкой
CSS imports; Node.js — от 22.19.0, TypeScript — от 5.8. Renderer-пакеты
подключаются явно: React, Vue, Solid, Svelte и Astro не устанавливаются
в приложение, которое использует только Web Components.

[Руководство по выпуску](release-npm.md) описывает текущий статус npm,
подготовку архивов и проверку их установки вне workspace. Для разработки
из исходников используйте [первый запуск](../tutorials/catalogue.md)
и зависимости `workspace:*`.

## Подключить стили

Загрузите семантические цвета, геометрию, движение, тему, тени и материалы
один раз на уровне приложения:

```typescript
import '@labpics/ui-colors/contract.css';
import '@labpics/ui-tokens/tokens.css';
import '@labpics/ui-tokens/motion.css';
import '@labpics/ui-core/theme.css';
import '@labpics/ui-core/shadow.css';
import '@labpics/ui-materials/material.css';
```

Цветовой CSS-контракт в этой версии workspace экспортирует пакет
`@labpics/ui-colors`; вычислительный движок — отдельный пакет `@labpics/colors`.
Используйте семантические `--lab-*` переменные из контракта для оформления
окружения компонента.

CSS материалов содержит исходные значения поверхностей до запуска JavaScript.
Web Components включают локальные правила внутри Shadow DOM; глобальный импорт
передаёт им значения темы и обслуживает элементы React вне Shadow DOM.

При необходимости подключите [шрифты](../../packages/fonts/):

```typescript
import '@labpics/fonts/fonts.css';
```

## Использовать Web Component

Импорт отдельного компонента регистрирует его custom element:

```typescript
import '@labpics/ui/button';
```

После импорта используйте его в HTML:

```html
<lab-button type="accent" kind="fill" size="m">Сохранить</lab-button>
```

`type` задаёт смысл действия, `kind` — оформление, `size` — размер.
`html-type` задаёт действие формы: `button`, `submit` или `reset`.
Кнопке без видимого текста нужен `aria-label`.

```html
<form id="profile">
  <lab-input label="Имя" name="name" required></lab-input>
  <lab-button html-type="submit" name="action" value="save">Сохранить</lab-button>
  <lab-button html-type="reset" kind="ghost">Сбросить</lab-button>
</form>
```

Зарегистрируйте `@labpics/ui/input` и `@labpics/ui/button` до использования.
`lab-button` участвует в форме через ElementInternals; отправка использует
нативный submitter. Браузер выполняет валидацию и событие `submit`, а `FormData`
получает `name/value` нажатой кнопки. Enter из `lab-input` использует первую
доступную submit-кнопку. `form` связывает кнопку с внешней формой по её `id`.
Отменённый `click` не отправляет форму.

`disabled`, `loading` и `fieldset[disabled]` блокируют действие. Reset
восстанавливает начальное локальное значение полей; управляемые значения
остаются решением приложения. Обработчик `submit` приложения выполняет
сохранение данных и при необходимости вызывает `preventDefault()`.
Подробнее — [контракт полей и форм](../reference/machine-fields.md).

## Использовать React

Добавьте `@labpics/ui-react` вместе с основным пакетом. React-пакет рисует обычные DOM-элементы и использует общий контракт компонентов.
Подключите стили приложения из примера выше, затем импортируйте нужный вход:

```tsx
import { Button } from '@labpics/ui/react/button';

export function SaveAction() {
  return (
    <Button type="accent" kind="fill" size="m" htmlType="submit">
      Сохранить
    </Button>
  );
}
```

При клиентском рендеринге стили Button входят в его модуль. Серверный HTML
должен получить стили до JavaScript. Для React Card подключите общую таблицу
на уровне страницы или layout:

```typescript
import '@labpics/ui-materials/material.css';
import '@labpics/ui-core/card.css';
```

Это требуется для любой серверной Card, включая вариант без изображения:
таблица задаёт отступы, типографику и геометрию уже в первом кадре.

Для серверного React Chip также импортируйте статический CSS на уровне страницы
или layout. Сборщик должен включить его в стили, загружаемые вместе с HTML:

```tsx
import '@labpics/ui-core/chip.css';
import { Chip } from '@labpics/ui-react/chip';

export function DesignFilter() {
  return <Chip defaultSelected>Дизайн</Chip>;
}
```

Клиентский модуль Chip добавляет стили после запуска JavaScript. Явный CSS import
сохраняет геометрию и оформление серверного HTML уже до hydration.

Для интерактивного обработчика
используйте `onClick` и обычную границу client-компонента своего фреймворка.
React Button рисует нативный `<button>`, поэтому `htmlType="submit"`
работает непосредственно внутри формы.
В Vue, Svelte, Solid и Astro используйте соответствующий
[пакет привязки](../reference/packages.md) и его публичные входы.

## Выбрать тему и материал

Выбор задаётся на корне приложения или отдельной области:

```typescript
import { setMaterial, setTheme } from '@labpics/ui-core';

setTheme(document.documentElement, 'dark');
setMaterial(document.documentElement, 'acrylic');
```

Для поверхностей Materials подключите его CSS и смонтируйте runtime
один раз в браузере:

```typescript
import '@labpics/ui-materials/material.css';
import { mountMaterialRuntime } from '@labpics/ui-materials';

const disposeMaterials = mountMaterialRuntime();

export function disposeApp() {
  disposeMaterials();
}
```

Вызовите `disposeApp()` при удалении приложения или завершении его
клиентской области.

Поверхности обозначаются классом `lab-material`. Runtime выбирает эффект
по ближайшей области `data-material` и возможностям браузера.
Он также обслуживает краевой progressive blur с атрибутом `data-veil`.
Серверная сборка загружает CSS; runtime монтируется после появления DOM.

Для Lit Card с `slot="media"` подключите также `@labpics/ui-core/card.css`
в статическую таблицу стилей страницы. Этот CSS определяет стык изображения
и Content ещё до регистрации элемента. В отдельном ShadowRoot подключите его
в таблицу стилей этого корня. Lit передаёт внутренние стили через серверный
DSD; общий `material.css` и эти правила слотов должны загружаться вместе с HTML,
а не через позднюю инъекцию клиентского JavaScript.

Значения осей и условия исполнения описаны в
[справочнике тем и материалов](../reference/theme-materials.md).
