# Опубликовать образ каталога

[Каталог](../tutorials/catalogue.md) собирается из тех же исходников, что и SDK.
После слияния в `main` [Publish component catalog](../../.github/workflows/catalog-image.yml)
проверяет страницы, ресурсы и версию в готовом образе Caddy и публикует его в GHCR.
Для повторной сборки запустите тот же процесс на `main`.

## Передать образ в эксплуатацию

1. Откройте сводку успешной сборки и сверьте исходный коммит.
2. Передайте в Labpics Infra точную ссылку `ghcr.io/labpics-team/labui-catalog@sha256:…`.
   Публичный адрес появится после отдельного развёртывания.
3. После развёртывания сверьте digest запущенного образа и метку
   `org.opencontainers.image.revision`. Из корня проекта запустите проверку
   и введите через пробел адрес из HTTPS-маршрута Labpics Infra и полный SHA
   из ссылки `Source` в сводке сборки (40 символов).

```bash
read -r -p 'URL каталога и SHA > ' CATALOG_URL FULL_GIT_SHA &&
  node scripts/catalog/check-deployment.mjs "$CATALOG_URL" "$FULL_GIT_SHA"
```

Команда проверяет `/version.json`, страницы, ресурсы, кэширование и отсутствие тестовых страниц.
Откройте компонент в браузере и переключите светлую и тёмную темы.
Для отката верните предыдущий digest через Labpics Infra.

## Проверить сборку локально

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter @labpics/ui-docs preview
```

Сборка находится в `apps/docs/dist`. Относительные пути позволяют менять адрес каталога.
В образ попадают только сборка и настройки сервера. Тестовые страницы `_fixtures` исключены.
