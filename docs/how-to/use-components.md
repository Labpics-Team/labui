# Подключение компонентов

## Установить Web SDK

В [GitHub Releases](https://github.com/Labpics-Team/labui/releases) возьмите
комплект из одного Web-выпуска: `ui`, `fonts`, `ui-core`, `ui-colors`,
`ui-tokens`, `ui-materials` и `ui-shadow`. Сложите семь архивов в пустую
папку `labui` внутри приложения и установите их вместе:

```sh
npm install ./labui/*.tgz
```

В PowerShell передайте файлы явно: `npm install (Get-ChildItem ./labui/*.tgz).FullName`.
Для привязки фреймворка добавьте только её архив из того же выпуска. Инструкция
в некоторых выпусках показывает установку одного Core без `@labpics/ui`;
для примеров ниже нужен полный комплект. Его можно также
[собрать из исходников](release-npm.md#проверить-реальные-архивы).

## Подключить стили

В приложении с полным SDK и сборщиком, поддерживающим CSS imports,
один раз подключите общие стили:

```typescript
import '@labpics/ui/styles.css';
```

Эта таблица подключает цвета, геометрию, движение, материалы и шрифты. Компоненты
импортируются отдельно. Для разработки самой библиотеки откройте
[локальный каталог](../tutorials/catalogue.md).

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
import { setMaterial, setTheme } from '@labpics/ui';

setTheme(document.documentElement, 'dark');
setMaterial(document.documentElement, 'acrylic');
```

Для эффектов Glass, Acrylic и краевого размытия смонтируйте runtime
один раз в браузере:

```typescript
import { mountMaterialRuntime } from '@labpics/ui/materials';

const disposeMaterials = mountMaterialRuntime();

export function disposeApp() {
  disposeMaterials();
}
```

Вызовите `disposeApp()` при удалении приложения или завершении его
клиентской области. Для собственного ShadowRoot подключите `material.css`
в этом корне и передайте его в `mountMaterialRuntime(root)`.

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
