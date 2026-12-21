# Карта пакетов

Пакеты и приложения входят в [pnpm workspace](../../pnpm-workspace.yaml).
Актуальные exports, зависимости и команды находятся в их `package.json`.

| Пакет | Ответственность | Источник |
| --- | --- | --- |
| `@labpics/ui` | Публичный вход, общий CSS и отдельные renderer subpaths | [Public entry](../../packages/ui/) |
| `@labpics/ui-core` | Web Components, общие типы, поведение и Lit SSR | [Core](../../packages/core/) |
| `@labpics/ui-react` | React-компоненты над общим контрактом | [React](../../packages/react/) |
| `@labpics/ui-vue` | Vue-привязка | [Vue](../../packages/vue/) |
| `@labpics/ui-svelte` | Svelte-привязка | [Svelte](../../packages/svelte/) |
| `@labpics/ui-solid` | Solid-привязка | [Solid](../../packages/solid/) |
| `@labpics/ui-astro` | Astro-привязка | [Astro](../../packages/astro/) |
| `@labpics/adapter-codegen` | Генерация общих частей привязок | [Adapter codegen](../../packages/adapter-codegen/) |
| `@labpics/ui-colors` | Цветовой CSS-контракт Lab UI на LabColors | [Colors](../../packages/colors/) |
| `@labpics/ui-tokens` | Геометрия, типографика, слои и токены движения | [Tokens](../../packages/tokens/) |
| `@labpics/ui-shadow` | Семантические тени | [Shadow](../../packages/shadow/) |
| `@labpics/ui-materials` | Solid, Glass, Acrylic и progressive blur | [Materials](../../packages/materials/) |
| `@labpics/fonts` | Geist и Geist Mono с лицензией OFL | [Fonts](../../packages/fonts/) |
| `@labpics/ui-docs` | Каталог, примеры и браузерные проверки | [Приложение каталога](../../apps/docs/) |

Компоненты Core и привязок имеют отдельные входы, например
`@labpics/ui-core/button` и `@labpics/ui-react/button`.
Регистрирующие Web Component входы и CSS имеют побочные эффекты;
используйте объявленные exports пакета.

Все CSS-файлы Core сохраняются общим правилом `sideEffects: ["**/*.css", ...]`.
Перечень отдельных стилей не ведётся: новый компонент должен попадать в
production-сборку вместе со своим CSS. React включает импортированные стили
через штатный `injectStyle` tsup. Проверка
`packages/react/test/css-delivery.test.mjs` берёт все CSS-входы из exports Core,
собирает каждый с minification/tree shaking и исполняет результат, подтверждая
доставку стиля. Dev-сервер эту гарантию не проверяет. Основания:
[esbuild: tree shaking и side effects](https://esbuild.github.io/api/#tree-shaking),
[побочные эффекты CSS в библиотеке](https://webpack.js.org/guides/tree-shaking/#full-example-understanding-side-effects-with-css-files).

`@labpics/ui/button` и `@labpics/ui/lit/button` перенаправляют к Core;
`@labpics/ui/react/button` — к React. Renderer-пакеты являются optional peers
основного пакета. Генератор использует package manifests и общий каталог:
отдельного списка компонентов в umbrella нет.

Установка архивов вне workspace и штатный npm-выпуск описаны в
[руководстве по выпуску](../how-to/release-npm.md).

Императивные Solid/Svelte-привязки используют общий
[`@labpics/ui-core/adapter-runtime`](../../packages/core/src/adapter-runtime.ts).
Он передаёт только изменившиеся значения приложения. Первоначально отсутствующий
prop не затрагивает default или отражённое состояние элемента. Снятие ранее
переданного строкового/булевого prop удаляет атрибут один раз; снятие JS-property
prop освобождает управление его текущим значением. Явные `null`, `false` и пустые
значения передаются по контракту компонента.

Инструкции подключения находятся в
[практическом руководстве](../how-to/use-components.md),
области ответственности — в [объяснении устройства](../explanation/architecture.md).

## Порядок финализации ESM/CJS

Публичный `build` каждого tsup-пакета последовательно завершает tsup (JS **и** DTS),
копирует собственные CSS/assets, затем вызывает общий
`scripts/packages/dual-entry.mjs`. CJS runtime и `.d.cts` выводятся из объявленных
exports и уже существующих канонических ESM-файлов; отсутствующая `.d.ts` прерывает
сборку. React `'use client'` переносится из канонического модуля в его CJS facade.
У материалов нет второго ручного генератора этих файлов.

Финализация не использует `onSuccess`: в tsup этот callback относится к JS и может
сработать до очистки/вывода деклараций отдельным DTS worker. Поэтому он не задаёт
порядок подготовки установленного пакета. Источник:
[разъяснение мейнтейнера tsup, issue #700](https://github.com/egoist/tsup/issues/700).
Проверка установки архивов запускает одновременно ESM/CJS runtime и строгие `.mts`
и `.cts` потребители, чтобы подтвердить общий экземпляр API и разрешение типов.

`scripts/packages/bundle.mjs` запускает официальный CLI из `tsup` package `bin`
с локальным пределом V8 old space 4096 MiB. Чистая Core DTS-сборка превышает
стандартный предел около 2 GiB в проверенном Node 24 окружении; при 4096 MiB она
завершилась. Предел задан один раз для процесса сборки, не требует скрытого
`NODE_OPTIONS` у разработчика и не влияет на установленную библиотеку или приложение.
Источник параметра: [Node CLI: max-old-space-size](https://nodejs.org/api/cli.html#--max-old-space-sizesize-in-mib).
