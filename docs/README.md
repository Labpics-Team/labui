# Документация Lab UI

Начните с [каталога компонентов](https://labpics-team.github.io/labui/components.html): в нём собраны варианты,
их свойства, события и примеры. Руководства ниже описывают работу
с исходниками и действующими веб-пакетами.

## Обучение

- [Первый запуск каталога](tutorials/catalogue.md) — собрать проект и открыть компонент.

## Практические руководства

- [Подключение компонентов](how-to/use-components.md) — Web Components, React, стили и материалы.
- [Выпуск веб-пакетов](how-to/release-npm.md) — версии, архивы, установка вне workspace и npm.
- [Публикация каталога](how-to/publish-catalog.md) — сборка и доставка статической документации.
- [Установка Compose SDK](../native/compose/DISTRIBUTION.md) — Maven и платформенные требования.
- [Участие в проекте](../CONTRIBUTING.md) — выбрать место изменения и проверить результат.
- [Сообщение об уязвимости](../SECURITY.md) — приватный канал и данные для воспроизведения.

## Справочник

- [Каталог компонентов](reference/catalog.md) — семейства, соответствие Figma и обнаруженные API Web/Compose.
- [Badge](reference/badge.md) — авторские цвета, геометрия, знаки и состояния метки Web/Compose.
- [Измерение Sheet](reference/sheet.md) — естественная высота, прокрутка и пересчёт Flex без фонового цикла кадров.
- [Темы и материалы](reference/theme-materials.md) — оси, публичные входы и жизненный цикл runtime.
- [Карта пакетов](reference/packages.md) — назначение пакетов и источники API.
- [Данные и составные компоненты](reference/data-and-compositions.md) — графики, сообщения, уведомления, Timeline и Drag Button.
- [Нативные поля](reference/native-inputs.md) — ввод, выбор и управляемые значения Compose.
- [Нативные окна](reference/native-overlays.md) — модальность, фокус и закрытие Compose.
- [Инварианты](reference/invariants.md) — законы системы, их область и владелец.

## Объяснение

- [Устройство системы](explanation/architecture.md) — отношения компонентов, адаптеров, Colors, Motion и Materials.

Документация разделена по [Diátaxis](https://diataxis.fr/).
Инварианты оформляются как подтип Reference; причины решений относятся
к Explanation. Состояние реализации и доставки хранится в плане проекта.

