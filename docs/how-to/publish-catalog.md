# Опубликовать каталог компонентов

Публичный каталог — [ui.lab.pics/components.html](https://ui.lab.pics/components.html).
Он собирается из того же commit, что и SDK; отдельной копии компонентов нет.
Исходники и образ принадлежат этому репозиторию. [Labpics Infra](https://github.com/Labpics-Team/labpics-infra/tree/main/services/labui)
хранит digest образа, ресурсы и HTTPS-маршрут общего Gateway. Адресов узлов в продукте нет.

## Выпустить новую версию

1. Доставьте проверенное изменение в `main`.
2. Дождитесь workflow [Publish component catalog](../../.github/workflows/catalog-image.yml).
   Он устанавливает зафиксированные зависимости, выполняет `pnpm build`, создаёт
   образ Caddy и проверяет запуск с read-only filesystem, страницы, ресурсы и Git SHA.
   После проверки workflow публикует `ghcr.io/labpics-team/labui-catalog`.
3. Возьмите полную ссылку `ghcr.io/labpics-team/labui-catalog@sha256:…`
   из Summary этого запуска и обновите образ в `services/labui/k8s/workload.yaml`
   через PR в Infra. Тег с Git SHA помогает найти выпуск; развёртывание использует digest.
4. После слияния Infra PR дождитесь штатного reconcile Argo CD и Ready Deployment `catalog`
   в namespace `labui`. Проверьте публичный адрес командой ниже, затем откройте
   компонент и переключите светлую и тёмную темы в браузере.

```sh
node scripts/catalog/check-deployment.mjs https://ui.lab.pics FULL_GIT_SHA
```

Проверка сравнивает `/version.json` с ожидаемым commit, загружает страницы и их
ресурсы, проверяет HTTP-кэширование и отсутствие тестовых fixtures на публичном входе.
Образ сохраняет тот же SHA в OCI label `org.opencontainers.image.revision`.
Связку live Pod → digest → source SHA проверяют при выпуске; HTTP 200 сам по себе её не доказывает.

Для повторной сборки запустите workflow на `main`. Другие ветки не публикуются.
Для отката верните предыдущий digest отдельным Infra PR. У каталога нет базы
или постоянного тома, поэтому откат не требует преобразования данных.

## Проверить сборку локально

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter @labpics/ui-docs preview
```

Статическая сборка находится в `apps/docs/dist`. Vite использует относительный
`base: './'`, поэтому ресурсы не привязаны к хостингу. Docker context `apps/docs`
включает только сборку и настройки сервера; `_fixtures` исключены. Сервер работает
без root, записи на диск, административного API и собственного TLS: HTTPS завершает
общий Gateway инфраструктуры. HTML и сведения о версии требуют проверки свежести,
а файлы с хешами в `/assets/` кэшируются как immutable.

GitHub Pages не используется: организация отключила создание Pages.
Публикация через существующие GHCR и Kubernetes не требует нового платного сервиса
и не меняет настройки организации, npm или Compose SDK.

## Первоисточники

- [GitHub: публикация Docker-образов](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images).
- [Caddy: статические файлы](https://caddyserver.com/docs/caddyfile/directives/file_server).
- [Vite: относительный путь ресурсов](https://vite.dev/guide/build#relative-base).
- [Labpics: доставка приложения через GitOps](https://github.com/Labpics-Team/labpics-infra/blob/main/docs/how-to/deploy-service.md).
