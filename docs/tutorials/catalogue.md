# Первый запуск каталога

Здесь можно примерить компонент до подключения к приложению. Если уже выбрали,
[установите Web SDK](../how-to/use-components.md) без сборки каталога.

## Запустить локально

Понадобятся Git, Node.js и pnpm. Версии Node.js и pnpm указаны в
[package.json](../../package.json) в полях `engines.node` и `packageManager`.

```sh
git clone https://github.com/Labpics-Team/labui.git
cd labui
pnpm install --frozen-lockfile
pnpm build
pnpm --filter @labpics/ui-docs dev
```

Каталог использует собранные пакеты. Чтобы посмотреть уже собранную страницу
без сервера разработки, вместо последней команды запустите
`pnpm --filter @labpics/ui-docs preview`.

## Примерить кнопку

Откройте адрес из терминала. Выберите **Каталог компонентов → Button**
или перейдите по пути `/components.html?component=button`.
Измените оформление и размер кнопки, переключите тему. Сравните варианты
и посмотрите, какие свойства отвечают за разницу.

На странице `/button.html` можно сравнить одну кнопку в Web Components,
React и Vue. Чтобы повторить её в проекте, выберите
[импорт для своего приложения](../how-to/use-components.md#установить-web-sdk).
