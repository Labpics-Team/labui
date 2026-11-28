# Опубликовать каталог компонентов

Публичный каталог находится на [GitHub Pages](https://labpics-team.github.io/labui/components.html).
Он собирается из того же commit, что и SDK; отдельной копии компонентов нет.

После доставки изменения в `main` workflow [Publish component catalog](../../.github/workflows/docs-pages.yml)
устанавливает зафиксированные зависимости и выполняет `pnpm build`. Сборка каталога
проверяет производные данные API. Затем штатные GitHub Pages actions публикуют
содержимое `apps/docs/dist`.

Для повторной доставки откройте этот workflow в GitHub Actions и запустите его
на `main`. Другие ветки не публикуются. Job `deploy` показывает URL результата;
проверяйте страницу компонента и переключение темы по этому адресу.

## Проверить сборку перед доставкой

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter @labpics/ui-docs preview
```

Vite использует относительный `base: './'`: CSS, JavaScript и ресурсы работают
как в корне домена, так и по пути `/labui/`. При смене размещения меняется
настройка доставки, а не компоненты или ссылки на ресурсы.

Статическая сборка — артефакт доставки. Browser diagnostics остаются локальными
в своих CI jobs; публикация сайта не меняет этот контракт.

## Первоисточники

- [GitHub: custom workflows for Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
- [Vite: относительный путь ресурсов](https://vite.dev/guide/build#relative-base).
