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

У SDK одна ESM-реализация и один граф деклараций. Настоящие `.cjs`-входы используют штатный `require(ESM)` Node; `.d.cts` описывают этот же переход обычным импортом. Общий финализатор `scripts/packages/dual-entry.mjs` выводит facades из conditional exports пакета после завершения tsup и копирования CSS/assets; `onSuccess` не используется для деклараций. Поэтому ESM и CJS получают одинаковые классы и singleton-значения, а `HTMLElementTagNameMap` не объявляется двумя несовместимыми копиями классов.

Синхронные CJS-входы не допускают top-level await в своём графе. Это проверяется реальным `require()` и SSR обоих форматов в установленном приложении. Мы не используем `import type` для реэкспорта runtime-значений: старые версии TypeScript пропускали такой ошибочный мост, но это не поддерживаемый контракт.

Основной пакет зависит от Core и оснований. React/Vue/Solid/Svelte/Astro объявлены optional peers: установка `@labpics/ui` не устанавливает их фреймворки. Для React используются `@labpics/ui` и `@labpics/ui-react`; импорт компонента — `@labpics/ui/react/button`.

## Проверить реальные архивы

```sh
pnpm build
pnpm release:pack --dir /tmp/labui-release
pnpm release:verify --dir /tmp/labui-release
```

`release:pack` использует штатный `pnpm pack`, который заменяет `workspace:` реальными версиями. Общий MIT-текст добавляется через `prepack`; шрифты сохраняют свои OFL-лицензии. В каждом архиве проверяются объявленные exports, наличие файлов и отсутствие локальных runtime-зависимостей.

`release:verify` создаёт два независимых временных приложения вне репозитория и устанавливает архивы без aliases, доступа к исходникам и автоматической установки peers. Первое устанавливает только основной пакет: проверяются отсутствие React и других фреймворков, ESM/CJS, строгие `.mts`/`.cts` с `skipLibCheck: false`, недопустимые типы и сборка CSS со шрифтами и изображениями. Второе явно устанавливает renderer-пакеты: проверяются компонентные subpaths всего каталога, React refs, SSR и декларации привязок. У каждого приложения свой неизменяемый набор зависимостей и overrides, установка и lockfile; правило frozen-lockfile в CI сохраняется.

Проверка удаляет оба временных приложения. В каталоге выпуска остаются архивы, `release.json` с версиями и SHA-512, и результат `verified.json`, связанный с точными байтами архива. Публикация читает этот набор и не пересобирает его.

## Назначить версии

Changesets уже входит в инструменты проекта:

```sh
pnpm changeset
pnpm version-packages
pnpm package:generate
```

Зафиксируйте изменения версий и changelog, доставьте их в `main` с успешным CI. Версия разработки `0.0.0` и архив из незакоммиченного дерева не публикуются. Версии разных пакетов могут отличаться; зависимости записываются по их фактическим версиям. `access` в Changesets и `publishConfig` SDK-пакетов — `public`.

## Первый выпуск и доступ

Актуальные опубликованные версии проверяются в npm registry, а оформленные выпуски — в [GitHub Releases](https://github.com/Labpics-Team/labui/releases). Отсутствие публичной версии не подтверждает право на имя или scope.

Первый выпуск требует авторизованного npm-аккаунта с правом публикации в `@labpics`. GitHub-доступ не заменяет npm-доступ.

Первоначально публикуется полноценный проверенный набор через штатный npm login и `release:publish`; placeholder-пакеты не нужны. После появления пакетов настройте для каждого npm Trusted Publisher:

| Поле | Значение |
| --- | --- |
| Organization / user | `Labpics-Team` |
| Repository | `labui` |
| Workflow filename | `npm-release.yml` |
| Allowed actions | **Allow npm publish** и **Allow npm dist-tag** |

Настройка требует npm write-доступа и 2FA. Разрешения `npm publish` и `npm dist-tag` независимы: для продвижения уже опубликованного набора с `next` на `latest` нужны оба. npm позволяет настроить доверие только для существующего пакета. Новый trusted publisher должен выполнить первый успешный выпуск в течение указанного npm срока; на дату проверки это два дня.

## Последующие выпуски

В GitHub Actions запустите **npm release** на `main`. Workflow берёт архивы успешной группы слияния этого коммита: их собрали на Node 24 и проверили в установленном приложении на Node 22. Если этих архивов нет или их нельзя подтвердить, workflow собирает новый комплект как раньше. Перед выдачей любая копия проходит установочную проверку на Node 24. Для публикации выберите `publish=true` и тег `next` либо `latest`.

Для [установки в приложение](use-components.md) используйте выпуск Web SDK.
При `publish=false` для публикации временно доступен архив сборки
`npm-sdk-archives`: пакеты, `release.json` и `verified.json`.
Скачайте его через `gh run download <run-id> --repo Labpics-Team/labui --name npm-sdk-archives --dir /absolute/labui-release`.
После первоначального `npm login` команда `release:publish` принимает этот
каталог и проверяет записанные SHA-512 перед публикацией; повторная сборка
не требуется.

Workflow использует GitHub-hosted runner, Node 24 и OIDC `id-token: write`. Отдельный шаг устанавливает точную официальную версию npm, указанную в `npm-release.yml`; версия, случайно поставленная вместе с Node, не определяет возможности выпуска. OIDC для dist-tags требует npm **11.21.0 или новее в ветке 11**, либо **12.2.0 или новее**. Скрипт проверяет это до обращения к registry. Новый npm token или GitHub secret не требуется. npm сам формирует provenance для публичного пакета из публичного репозитория. `npm whoami` не проверяет OIDC-разрешения: их проверяют операции публикации и изменения тега.

Эквивалент после локальной подготовки и штатной npm-авторизации:

```sh
pnpm release:publish --dir /tmp/labui-release --tag next
```

Скрипт заранее проверяет конфликты неизменяемых версий, публикует зависимости перед потребителями и сверяет `dist.integrity` registry с SHA-512 проверенного архива. После этого он устанавливает выбранный dist-tag для **всех** пакетов набора и повторно читает его из registry. Уже совпадающие версии не публикуются повторно; уже правильные теги не изменяются. Существующая версия с другими байтами останавливает выпуск до первой публикации или смены тега. Неподтверждённый тег завершает команду ошибкой; prerelease не публикуется под `latest`.

Для продвижения проверенного `next` в стабильный выпуск используйте тот же каталог архивов:

```sh
pnpm release:publish --dir /tmp/labui-release --tag latest --dry-run
pnpm release:publish --dir /tmp/labui-release --tag latest
```

`--dry-run` проверяет набор и вызывает только `npm publish --dry-run` для отсутствующих версий; dist-tags не изменяются. Повтор реального запуска идемпотентен. npm не предоставляет атомарную смену тегов нескольких пакетов: после частичного сбоя повтор синхронизирует оставшиеся теги и подтверждает полный набор.

Быстрая проверка этого пути — `node --test scripts/release/publish.test.mjs`. Она читает реальные временные архивы и подтверждение их байтов, а обращения к registry и npm заменяет изолированными I/O. Сеть, публикация и реальные dist-tags в проверке не используются.

## Первоисточники

- [Node: package exports, ESM/CJS и условия](https://nodejs.org/api/packages.html).
- [Node: одна реализация пакета и require(ESM)](https://nodejs.org/learn/modules/publishing-a-package).
- [TypeScript 5.8: require(ESM) в NodeNext](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html).
- [TypeScript: почему type-only мост не описывает runtime-экспорты](https://github.com/microsoft/typescript-go/issues/3347).
- [pnpm: workspace-зависимости при pack / publish](https://pnpm.io/workspaces/).
- [npm: optional peer dependencies](https://docs.npmjs.com/cli/configuring-npm/package-json#peerdependenciesmeta).
- [npm: Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).
- [npm: dist-tags через Trusted Publishing, версии CLI и разрешения](https://docs.npmjs.com/trusted-publishers/#managing-dist-tags-with-trusted-publishing).
- [npm: штатная команда dist-tag](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/).
- [npm: настройка trust через CLI и требования](https://docs.npmjs.com/cli/commands/npm-trust/).
