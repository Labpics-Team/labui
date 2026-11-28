# Framework SSR и гидратация

Обычные компоненты `@labpics/ui-vue`, `@labpics/ui-solid` и `@labpics/ui-svelte`
рендерят содержательный HTML с declarative shadow DOM через серверный renderer
своего framework. Host, light DOM, слоты и обработчики остаются его узлами.
Lit гидратирует только shadow root. Дизайн и поведение берутся из того же компонента
ядра, что используется при клиентском рендере.

Общие [стили приложения](../how-to/use-components.md#подключить-стили) включаются
в CSS, загружаемый вместе с HTML: semantic colors, tokens, motion, theme и shadow.
DSD уже содержит стили самого элемента, но не заменяет этот общий контракт.

Для серверной сборки нужен optional peer `@lit-labs/ssr` версии `^4.1.0`.
Клиент подключает `@lit-labs/ssr-client/lit-element-hydrate-support.js` **до загрузки
модулей компонентов**. Надёжная граница при разделении сборки на chunks:

```js
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
const { hydrateApplication } = await import('./application.js');
await hydrateApplication();
```

`application.js` импортирует LabUI и запускает обычную гидратацию:

| Framework | Сервер | Клиент |
|---|---|---|
| Vue | `renderToString(createSSRApp(App))` | `createSSRApp(App).mount(root)` |
| Solid | `renderToString(() => <App />)` | `hydrate(() => <App />, root)` |
| Svelte 5 | `render(App).body` | `hydrate(App, { target: root })` |

Solid также требует обычный `HydrationScript` в документе. Компоненты, props и
структура light DOM одинаковы на сервере и клиенте. Браузер потребляет DSD-шаблон
при разборе исходного HTML, поэтому клиентское дерево не содержит этого элемента.

## Первое клиентское подключение

При обычном client-only mount все объявленные inputs доступны до
`connectedCallback` и старта машины. Правильного значения свойства после mount
недостаточно: `defaultValue`, например, машина принимает только при инициализации.

Адаптеры передают пакет `{ specs, props }` через обычное DOM-свойство `LabElement`.
Его имя задаёт `LAB_INPUTS_PROPERTY` из `adapter-runtime`, setter применяет общий
`forwardDeclared`. Vue использует forced property binding, Solid — `prop:`,
Svelte — setter custom element. Эти операции выполняются до вставки нового узла.
Свойство не отражается в HTML; сервер по-прежнему использует element SSR snapshot.
При гидратации тот же setter принимает существующие значения через правила
adoption ниже, а дальнейшие реактивные изменения проходят этим же путём.

Refs, `$effect`, actions и `onMount` не определяют момент initial forwarding:
они могут сработать после connection. Вложенный отсоединённый DOM-родитель способен
скрыть такую ошибку; установленный consumer проверяет также верхнеуровневые узлы.

Первоначально отсутствующий input сохраняет constructor default. При снятии
ранее заданного атрибутного input адаптер удаляет атрибут, а boolean также
сбрасывает property. Снятие JS-property input через `undefined` прекращает
последующие записи и оставляет текущее свойство элемента. Это не выбирает режим
контрола: например, у Select явный `null` освобождает выбор, а массив, включая
`[]`, задаёт controlled value. Снятие binding не заменяет этот API и не сбрасывает
`defaultValue`.
Это правило DOM input binding Vue/Solid/Svelte; семантика native React
определяется API его компонентов.

## Слоты Svelte 5

Публичные имена props сохраняются, включая `state`. Генератор назначает входам
собственные локальные имена через [переименование при destructuring `$props`](https://svelte.dev/docs/svelte/$props#Renaming-props).
Поэтому они не затеняют runes (`$state`, `$derived`, `$effect`) или внутренние
переменные обёртки. Список запрещённых имён компонентов не требуется.

Неименованное содержимое передаётся через `children`. Фиксированные named snippets
сохраняют свои имена (`description`, `iconEnd` и другие). Для динамических имён и
совпадений со скалярным prop используется `slots: Readonly<Record<string, Snippet>>`:

```svelte
<script>
  import { Tabs } from '@labpics/ui-svelte';
  let draftText = $state('Черновик');
  const items = [
    { value: 'draft', label: 'Черновик' },
    { value: 'history', label: 'История' },
  ];
</script>

{#snippet draft()}
  <textarea bind:value={draftText}></textarea>
{/snippet}
{#snippet history()}<p>Сохранённые версии</p>{/snippet}

<Tabs {items} defaultValue="draft" slots={{ draft, history }} />
```

Ключ `slots` — точное имя native slot. Явная запись в `slots` заменяет одноимённый
фиксированный snippet prop. Например, `Tooltip` принимает строковый `content`, а
богатое содержимое — `slots={{ content: richContent }}`. Адаптер создаёт оболочки
`display:contents` по умолчанию, сохраняет их по имени и рендерит snippets штатным Svelte.

Когда слот задаёт геометрию своих непосредственных детей, Core объявляет собственный
контейнер в `static slotWrappers`. Генератор переносит это объявление в привязки и SSR:
Button использует `lab-button-icon`, а ChatBubble — `lab-chat-media` для именованного
`media`. У контейнера собственный slot, поэтому его CSS обращается к самой картинке
или иконке через `::slotted`, без обхода дерева и изменения узлов framework. Vue и
Svelte также выводят DSD контейнера при серверном render: правильные размеры доступны
до гидратации. Это не отдельный реестр возможностей адаптеров.

Legacy-синтаксис `<Tabs><div slot="draft">...</div></Tabs>` не является этим API:
Svelte извлекает такую разметку в `$$slots`, а Svelte 5-компонент использует snippets.
Потребителю не нужно вручную создавать light-DOM оболочки или HTML-строки.

## Граница ядра

`@labpics/ui-core/element-ssr` — условный вход. Node получает серверную функцию,
браузер — функцию без snapshot и без импорта SSR engine. Выбор проверяется через
настоящие package exports, Node ESM/CJS, Vite SSR и metafile клиентской сборки.
Подстановка workspace source через aliases не квалифицирует установленный пакет.

`renderElementParts(tag, { specs, props, attributes })` возвращает отражённые host
атрибуты, атрибуты DSD-шаблона и содержимое shadow root. Он не возвращает host,
framework children или внешние Lit part markers. `renderToString` из `/ssr` и эта
функция используют один набор renderer: Textarea, LabElement, LitElement.

`attributes` передаёт доступные компоненту скалярные native атрибуты (`id`, `form`,
`aria-*`, `data-*`) до его render. Native boolean presence и строковое значение
`aria-hidden="false"` различаются. Объектные `class`/`style`, callbacks, refs и
snippets сохраняются у framework host; они не строкифицируются в серверном
экземпляре Lit. Строковые class/style могут читаться как обычные атрибуты.

Отключённый boolean, явный `null` и property-only модель передаются существующим
`data-lab-inputs` и восстанавливаются один раз до `connectedCallback`. Пропущенный
input оставляет конструкторный default. При первом framework-пробросе уже имеющийся
строковый атрибут с эквивалентным значением не переписывается: повтор вызвал бы
attribute reaction и затёр восстановленный Textarea draft. Начальное сравнение
учитывает нормализацию HTML-парсером CRLF и CR в LF. Последующее изменение caller
применяется с исходным значением, даже если оно отличается от прежнего лишь
переводами строк; обновление другого prop не повторяет старое значение.

## Статические HTML helpers

`renderTabs`, `renderButton` и остальные функции адаптерных `/ssr` возвращают
полный host как HTML-строку для статического серверного фрагмента. Их строковые
слоты принимают доверенный предрендеренный HTML; пользовательский текст экранирует
вызывающий код. Они не несут framework state или обработчики. Гидратация такого фрагмента через
Lit и нативная гидратация framework — разные проверяемые пути.

## Проверка

```sh
pnpm build
pnpm --filter @labpics/ui-docs test:framework-ssr
```

Проверка упаковывает SDK-пакеты с `exports` из каталога `packages`, устанавливает
их tarballs вне workspace и запускает двенадцать сценариев:
Vue/Solid/Svelte × Chromium/WebKit × client mount/SSR hydration. CSR-путь загружает
пустой root, фиксирует props при первом `connectedCallback`, проверяет initial
selection, взаимодействие, реактивные изменения и однократность `defaultValue`.
SSR-путь проверяет styled HTML до регистрации
custom elements, исходные host/shadow/light-DOM узлы, dirty Textarea и выделение,
обработчики snippets/slots, reactive updates, false/null/default inputs и новый
controlled value. Vue использует скомпилированные SFC и вложенный компонент.
Браузеры и временный consumer завершаются в `finally`.

Отдельная проверка `LABUI_BROWSERS=chromium node apps/docs/tests/slot-media-contract.mjs`
использует исходники и проверяет изображение 640×480 внутри host шириной 320 px:
нативный SSR и гидратацию Vue/Solid/Svelte и серверный helper, используемый Astro.
Размеры и соотношение сторон проверяются до и после гидратации без CSS-компенсаций
картинки в fixture. Без `LABUI_BROWSERS` выполняются Chromium и WebKit.
Основные входы Core, Materials, Shadow, Tokens, Colors и web-адаптеров проверяются
установленным TypeScript в NodeNext ESM/CJS с `strict: true` и
`skipLibCheck: false`. Проверка включает публичные типы размещения и материалов,
а также серверные helpers. ESM-only входы Colors и Svelte `/ssr` проверяются в ESM.
Версии framework peers берутся из `devDependencies` соответствующих SDK-пакетов.
Нативные Svelte-компоненты из основного входа проверяет `svelte-check` с теми же
`strict: true` и `skipLibCheck: false`: корректные props и snippets принимаются,
строка вместо snippet и размер вне публичного union отклоняются. Проверка также
отклоняет потерю типа до `any`. Обычный NodeNext `tsc` не является резолвером
`.svelte`-компонентов; ambient `*.svelte` shim не добавляется, потому что он может
скрыть реальные типы props. Серверный JS-вход `/ssr` сохраняет отдельную NodeNext-проверку.

[Результат](../evidence/framework-ssr-20261119/result.json) ·
[Исполняемая проверка](../../apps/docs/tests/framework-ssr-packed.mjs).

Основания: [Lit element parts](https://github.com/lit/lit/blob/main/packages/labs/ssr-react/src/lib/node/render-custom-element.ts),
[Vue SSR](https://vuejs.org/guide/scaling-up/ssr),
[обычный Vue wrapper с DSD](https://github.com/svebcomponents/svebcomponents/blob/main/packages/ssr-vue/src/lib/runtime/CustomElementWrapper.ts),
[Vue DOM property bindings](https://vuejs.org/guide/extras/web-components#passing-dom-properties),
[Solid hydrate](https://docs.solidjs.com/reference/rendering/hydrate),
[Svelte snippets](https://svelte.dev/docs/svelte/snippet),
[Svelte: packaging и декларации компонентов](https://svelte.dev/docs/kit/packaging),
[Svelte: проверка TypeScript через svelte-check](https://svelte.dev/docs/svelte/typescript),
[TypeScript: произвольные расширения и правила NodeNext](https://www.typescriptlang.org/tsconfig/allowArbitraryExtensions.html),
[Svelte 5.19 custom-element setters](https://github.com/sveltejs/svelte/blob/svelte%405.19.0/packages/svelte/src/internal/client/dom/elements/attributes.js),
[CSS Shadow: непосредственное содержимое slot](https://drafts.csswg.org/css-shadow-1/#slotted-pseudo),
[Lit: DSD и порядок hydration support](https://lit.dev/docs/ssr/client-usage/),
[HTML newline preprocessing](https://html.spec.whatwg.org/multipage/parsing.html#preprocessing-the-input-stream).
