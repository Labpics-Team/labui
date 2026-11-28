# Подготовить и выпустить npm-пакеты

Публичный вход системы — `@labpics/ui`. Список поставляемых пакетов определяется их `package.json`: непубличные dev-инструменты и документация не входят в выпуск. Поле `labui` каждого SDK-пакета задаёт его путь в umbrella и обязательность установки; компонентные входы выводятся из `catalog/registry.json`.

## Обновить производные входы

После изменения контракта или каталога:

```sh
pnpm --filter @labpics/adapter-codegen generate
pnpm package:generate
pnpm package:check
```

`package:generate` изменяет только производные exports и зависимости `packages/ui/package.json`. `pnpm build` создаёт тонкие ESM/CJS-реэкспорты, соответствующие декларации и копии CSS/assets. Реализации компонентов остаются в renderer-пакетах.

## Форматы и поддерживаемый toolchain

Node.js — **22.19.0 или новее**; TypeScript — **5.8 или новее**, для Node-приложений `module` / `moduleResolution` — `NodeNext`. Браузерные сборщики могут использовать `Bundler`.

У SDK одна ESM-реализация и один граф деклараций. Настоящие `.cjs`-входы используют штатный `require(ESM)` Node; `.d.cts` описывают этот же переход обычным импортом. Общий tsup preset выводит facades из conditional exports пакета. Поэтому ESM и CJS получают одинаковые классы и singleton-значения, а `HTMLElementTagNameMap` не объявляется двумя несовместимыми копиями классов.

Синхронные CJS-входы не допускают top-level await в своём графе. Это проверяется реальным `require()` и SSR обоих форматов в установленном приложении. Мы не используем `import type` для реэкспорта runtime-значений: старые версии TypeScript пропускали такой ошибочный мост, но это не поддерживаемый контракт.

Основной пакет зависит от Core и оснований. React/Vue/Solid/Svelte/Astro объявлены optional peers: установка `@labpics/ui` не устанавливает их фреймворки. Для React используются `@labpics/ui` и `@labpics/ui-react`; импорт компонента — `@labpics/ui/react/button`.

## Проверить реальные архивы

```sh
pnpm build
pnpm release:pack --dir /tmp/labui-release
pnpm release:verify --dir /tmp/labui-release
```

`release:pack` использует штатный `pnpm pack`, который заменяет `workspace:` реальными версиями. Общий MIT-текст добавляется через `prepack`; шрифты сохраняют свои OFL-лицензии. В каждом архиве проверяются объявленные exports, наличие файлов и отсутствие локальных runtime-зависимостей.

`release:verify` создаёт временное приложение вне репозитория и устанавливает архивы без aliases и доступа к исходникам. Сначала устанавливается только основной пакет: проверяется отсутствие React и других фреймворков, ESM/CJS, строгие `.mts`/`.cts` с `skipLibCheck: false`, недопустимые типы и сборка CSS со шрифтами и изображениями. Затем явно устанавливаются renderer-пакеты: проверяются компонентные subpaths всего каталога, React refs, SSR и декларации привязок.

Проверка удаляет временное приложение. В каталоге выпуска остаются архивы, `release.json` с версиями и SHA-512, и результат `verified.json`, связанный с точными байтами архива. Публикация читает этот набор и не пересобирает его.

## Назначить версии

Changesets уже входит в инструменты проекта:

```sh
pnpm changeset
pnpm version-packages
pnpm package:generate
```

Зафиксируйте изменения версий и changelog, доставьте их в `main` с успешным CI. Версия разработки `0.0.0` и архив из незакоммиченного дерева не публикуются. Версии разных пакетов могут отличаться; зависимости записываются по их фактическим версиям. `access` в Changesets и `publishConfig` SDK-пакетов — `public`.

## Первый выпуск и доступ

На 28 ноября 2026 года публичный npm registry возвращал 404 для `@labpics/ui`, всех `@labpics/ui-*`, `@labpics/fonts` и `@labpics/ui-colors`; GitHub Releases этого репозитория был пуст. Это означает отсутствие публичных версий, а не подтверждение прав на имена или scopes.

Первый выпуск требует авторизованного npm-аккаунта с правом публикации в `@labpics`. В рабочем окружении, где подготовлен этот путь, npm-авторизация отсутствовала. GitHub-доступ не заменяет npm-доступ.

Первоначально публикуется полноценный проверенный набор через штатный npm login и `release:publish`; placeholder-пакеты не нужны. После появления пакетов настройте для каждого npm Trusted Publisher:

| Поле | Значение |
| --- | --- |
| Organization / user | `Labpics-Team` |
| Repository | `labui` |
| Workflow filename | `npm-release.yml` |
| Allowed action | `npm publish` |

Настройка требует npm write-доступа и 2FA. npm позволяет настроить доверие только для существующего пакета. Новый trusted publisher должен выполнить первый успешный выпуск в течение указанного npm срока; на дату проверки это два дня.

## Последующие выпуски

В GitHub Actions запустите **npm release** на `main`. По умолчанию `publish=false`: workflow собирает и проверяет архивы. Для выпуска выберите `publish=true` и тег `next` либо `latest`.

Workflow использует GitHub-hosted runner, Node 24 и OIDC `id-token: write`. Новый npm token или GitHub secret не требуется. npm сам формирует provenance для публичного пакета из публичного репозитория. `npm whoami` не проверяет OIDC-разрешения: их проверяет операция публикации.

Эквивалент после локальной подготовки и штатной npm-авторизации:

```sh
pnpm release:publish --dir /tmp/labui-release --tag next
```

Скрипт заранее проверяет конфликты неизменяемых версий, публикует зависимости перед потребителями и сверяет `dist.integrity` registry с SHA-512 проверенного архива. Повтор после частичного успеха пропускает уже опубликованные совпадающие архивы. Существующая версия с другими байтами останавливает выпуск; prerelease не публикуется под `latest`.

## Первоисточники

- [Node: package exports, ESM/CJS и условия](https://nodejs.org/api/packages.html).
- [Node: одна реализация пакета и require(ESM)](https://nodejs.org/learn/modules/publishing-a-package).
- [TypeScript 5.8: require(ESM) в NodeNext](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html).
- [TypeScript: почему type-only мост не описывает runtime-экспорты](https://github.com/microsoft/typescript-go/issues/3347).
- [pnpm: workspace-зависимости при pack / publish](https://pnpm.io/workspaces/).
- [npm: optional peer dependencies](https://docs.npmjs.com/cli/configuring-npm/package-json#peerdependenciesmeta).
- [npm: Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).
- [npm: настройка trust через CLI и требования](https://docs.npmjs.com/cli/commands/npm-trust/).
