# Chat: сопоставление пяти оставшихся частей с авторским источником

Источник — публичная [библиотека Lab UI в Figma Community](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1), страница Chats. Чтение 28 ноября 2026 через официальный Figma API, без изменения файла. `source.json` содержит исходные размеры, свойства вариантов, дочерние слои, текстовые стили, значения цветов и прозрачности. Идентификаторы приватного файла и его слоёв удалены; сопоставление сохраняется по именам компонентов, вариантов и слоёв. Это источник измерений, а не снимок кодовой реализации.

## Подтверждённый объём

| Часть | Авторский контракт | Представление в коде |
| --- | --- | --- |
| Additional | 21 вариант: Signature, Reply, оба × Orange/Blue/Mint/Green/Indigo/Purple/Pink | `author`, `quote`, `color`; миниатюра Web `quote.thumbnail`, Native `quotePreview` |
| Chat-bubble | Два направления × Text/Contented text/Content/File/Voice/Link | Шесть `kind`, разные поверхности для текста и медиа, общий профиль Web/Compose |
| Direction arrow | Layout 12×32; painted vector x=1.62353, width=17.16944 | Уже существовавший точный canvas19×32/overhang7 сохранён; зеркалирование по направлению и RTL |
| Placeholder | Square, 3:4, 9:16, 1:2, 4:3, 16:9, 2:1, 3:1; Video boolean | `aspectRatio` и `kind`; конечное положительное число, по умолчанию квадрат; image/video предоставляет приложение |
| Status | Sent/Received/Read × Overlayed, Time, Checkmark | `sent`/`delivered`/`read`, `timestamp`, необязательный `delivery`; overlay автоматически в Content |

Additional: padding8, border-start2, radius8, thumbnail44/radius2, gap8; две текстовые строки 24 px с отступом −4 px. Высота Reply60; блок Reply без Signature68, с Signature96. Отрицательное значение реализовано допустимым отступом между строками, а не отрицательным CSS `gap`.

Status: типографика Geist Medium12/12, time48×16, glyph16. В исходнике Sent использует tertiary single, Received — info single, Read — info double. Overlay: padding8, radius12, inset4, высота32; в исходнике белые знаки, у Sent tertiary. Доступная реализация использует усиленные роли, описанные ниже. Миниатюры имеют radius2, широкое видео сохраняет место для управления благодаря внутренней прокрутке ряда.

Корневая текстовая поверхность: max560, radius16, padding16×12; File/Voice — padding12. Content не добавляет обычную поверхность и хвост к медиа. ContentedText соединяет медиаблок и нижнюю текстовую поверхность через зазор1. Link выводит текст сообщения перед preview с tint12%, border-start2, radius8 и padding12.

Исходные снимки: `figma-additional.png`, `figma-status.png`, `figma-text.png`. Изображения и текст из примеров Figma не становятся обязательными данными компонента.

## Осознанные адаптации

1. **Читаемость цветных подписей.** Исходный accent остаётся у границ и tint. Мелкий текст получает отдельный `chat-label-*` из общей Colors recipe: смешение с основным текстовым цветом. Коэффициенты задаются только в `chatBubble.additional.labelPrimaryMix`: normal light .45 / dark .30, more light .55 / dark .50. Компоненты не содержат локального color solver. Авторские малоконтрастные подписи не копируются как недоступный текст.
2. **Читаемость статуса.** Исходная подложка Dark@20 не защищает белое время на светлом медиа. Общая Colors role `chat-status-overlay-fill` задаёт opacity .60 в normal и .70 в more; компоненты получают готовый RGBA. На полностью белом медиа время имеет контраст 4.9469:1 / 7.1064:1. На обычной поверхности нейтральный Sent использует существующую secondary-роль, минимум 4.6301:1. Поверх медиа готовая роль `chat-status-overlay-sent` сохраняет white72% во всех режимах, поэтому Sent остаётся отличимым от Delivered и в more: консервативная оценка на белом фоне 3.4371:1 / 4.6107:1. Значимые знаки проверяются на ≥3:1 по фактическому фону из screenshot; текст — на ≥4.5/7:1. Размеры и исходные single/double контуры сохраняются.
3. **Автоматический перенос.** Figma вручную отделяет Last-Line. Код принимает один текст и сам переносит его, сохраняя footer отдельной строкой. Потребитель не синхронизирует разбивку с шириной, шрифтом или локализацией.
4. **Медиа принадлежат приложению.** `mediaItems` — один ряд до четырёх элементов с принятым состоянием. Сложные галереи передаются через media slot/composable; набор boolean-переключателей строк Figma не становится параллельной моделью количества. Пакет не создаёт медиадекодер или сетевой runtime.
5. **Sending/Failed и скрытый хвост** — расширения API. Они сохраняют доступные подписи и существующий контроль со стороны приложения.

## Проверки

- Core contract/SSR: 5 тестов, включая все восемь исходных ratios, отклонение NaN/Infinity/нулевого/отрицательного ratio до рендера, Additional и overlay в первом DSD-ответе.
- Colors: 8 Chat-тестов проверяют 112 пар подписей и 40 пар статуса foreground/background через официальный `evaluateWcag22`; ещё 11 тестов Program сохраняют общий Web/Native контракт и frozen `figma-reference.css`.
- Core TypeScript: проверка без ошибок; новый `color` отражён в сгенерированных Vue/Solid/Svelte/Astro адаптерах.
- Browser: `apps/docs/tests/chat-source.spec.ts`, **24/24 PASS** в Chromium и Firefox на публичных пакетах SDK `cd2f43b`. Проверены семь цветов, восемь ratios, три знака доставки, полностью белое медиа в Light/Dark × normal/more, отличие Sent от Delivered, реальный клик Retry с подключёнными Materials, RTL и 200% при ширине320. Контраст вычисляется публичным evaluator по заявленной краске и фактическому фону из PNG. В узком режиме проверяется не только viewport, но и положение миниатюры внутри цитаты и оставшаяся ширина текста. Итоговый журнал — `web/results.json`; PNG в `web/` просмотрены.
- WebKit: локальный рендер не завершён из-за отсутствующих системных библиотек; официальная установка требует пароля администратора. Тот же spec включён в обязательный WebKit CI; его финальный результат ещё ожидается и не обозначен локальным PASS.
- Native: адресный `ChatSourceRenderTest`, существующие `ChatPartsInteractionTest` и `CompositionsRenderTest`; итоговый журнал и выбранные PNG находятся в `native/`.

Консервативный нижний предел отношения контраста из Q55 bounds публичного Colors evaluator:

| Режим | Минимум среди семи оттенков на primary/secondary и их tint |
| --- | ---: |
| Light normal | 4.7324:1 |
| Dark normal | 5.0841:1 |
| Light more | 8.6823:1 |
| Dark more | 7.9511:1 |

Порог normal — [WCAG 2.2 SC 1.4.3, 4.5:1](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum); more дополнительно проверяет [7:1 для усиленного контраста](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced). Сравнение 7:1 выполняется по целочисленным границам evaluator, без округления к проходящему значению. Геометрия ratio следует [CSS Sizing, preferred aspect ratio](https://www.w3.org/TR/css-sizing-4/#aspect-ratio).

Поля `scope` в каталоге описывают эту границу сопоставления. Наличие `scope` само по себе не заменяет визуальную проверку, запуск нативного рендера или реальную установку пакета. Стандартный повтор Chromium/WebKit: `pnpm --filter @labpics/ui-docs exec playwright test tests/chat-source.spec.ts --project chromium --project webkit`. Локальный Firefox запускал только этот набор через изолированную конфигурацию; общий объём CI Firefox не расширялся.
