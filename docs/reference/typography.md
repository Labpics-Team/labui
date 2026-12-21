# Типографика

Авторский текстовый стиль задаётся целиком: семейство, кегль, интерлиньяж,
насыщенность и трекинг. Один кегль не определяет стиль. Например, у Geist
Regular 16/24 трекинг −0.25 px, а у Medium 16/24 — 0.

Источник точных ролей — [`text-styles.json`](../../packages/tokens/src/text-styles.json).
Каждая роль хранит идентификаторы текстового узла и стиля исходной Figma.
Исходные значения Figma находятся в [fixture](../../packages/tokens/test/fixtures/typography-source.json).

| Роль | Стиль Figma | Кегль / интерлиньяж | Вес | Трекинг |
| --- | --- | --- | --- | --- |
| `body` | Text/M-Common | 16 / 24 px | 400 | −0.25 px |
| `body-emphasized` | Text/M-Emphasized | 16 / 24 px | 500 | 0 |
| `headline` | Headline/L-Common | 20 / 20 px | 500 | −0.33 px |
| `caption-xs` | Caption/XS | 12 / 12 px | 500 | 0 |

Это подтверждённые общие роли, а не полный перечень стилей Figma.
Специальная типографика компонента остаётся в его профиле, пока её связь
с общей ролью не установлена. Например, Card Caption 14/12 не заменяется
на `caption-xs`, а Sheet Title сохраняет свой вес 600.

## Обновление шрифтов

Для обновления Geist или Geist Mono замените исходный WOFF2, обновите
[ссылку и SHA-256 в тесте](../../packages/fonts/test/fonts.test.ts) и запустите
`pnpm --filter @labpics/fonts test`. Для Geist обновите и файлы `geist_*.ttf` той же версии в [ресурсах Compose](../../native/compose/src/commonMain/composeResources/font).

## Проекции и потребители

Web получает `--lab-text-<role>-font-size`, `--lab-text-<role>-line-height`,
`--lab-text-<role>-font-weight` и `--lab-text-<role>-letter-spacing` в `tokens.css`.
Размеры и трекинг ролей выражены в rem: увеличение корневого размера шрифта
сохраняет их пропорции. Для применения полного стиля есть типизированный объект:

```ts
import { textStyle, type TextStyleRole } from '@labpics/ui-tokens';

const role: TextStyleRole = 'body';
const style = textStyle[role];
// Например, <p style={style}> в React.
```

Семейство следует общей `--lab-font-family`; штатная поставка — Geist.
DTCG хранит роли как составные токены `typography` с точными px-значениями,
числовым весом и относительным интерлиньяжем. Native-генератор читает эти же
токены и создаёт целые `TextStyle`, переводя размеры в sp. `LabTheme` добавляет
выбранное семейство и цвет. Внутренние `LabType.body/emphasized/title/caption`
выбирают авторскую роль целиком.

Native-компонент, выбирающий конечный tracking, использует внутреннюю
`TextStyle.withTypography`. Она одновременно применяет метрики и shaping:
при ненулевом tracking отключает необязательные `liga/clig`, как CSS;
при нулевом сохраняет обычные лигатуры. Простая замена `letterSpacing` через
`copy` после выбора роли может оставить неверные feature settings.
Это правило относится и к положительному, и к отрицательному tracking.
[Native render-тест](../../native/compose/src/desktopTest/kotlin/pics/lab/ui/TypographyShapingRenderTest.kt)
сравнивает настоящий Accordion и четыре роли с
[браузерными измерениями](../../native/compose/src/desktopTest/resources/typography-shaping.tsv).
[Браузерный скрипт](../../apps/docs/tests/typography-shaping-render.mjs) получает эти измерения.
Вертикальный рисунок проверяется отдельно от shaping.

В Compose публичный `LabText(text, modifier, style)` применяет авторский
linebox штатного `labFontFamily()`. `TextStyle` сохраняет заданные кегль,
интерлиньяж и tracking; `LabText` использует штатные accessibility и selection
механизмы `BasicText`. По умолчанию `TextOverflow.Visible` сохраняет выступающие
акценты и нижние выносные элементы. Ellipsis также сохраняет полный рисунок
оставшихся букв: native paragraph определяет усечение, а Skiko paint adapter
восстанавливает его вертикальный ink в пределах исходной ширины, только когда
оставшийся абзац полностью помещается по высоте. Частичная строка сохраняет
clip потребителя. `maxLines`, `minLines`, `softWrap`, минимальная и максимальная
высота сохраняют поведение native overflow.

Compose использует одну семью Geist на всех платформах. В поставке у начертаний
400, 500, 600 и 800 метрики `hhea` и `OS/2` занимают один em с сохранением
вертикального центра (850, −150, интервал 0 при 1000 единицах на em).
Так в Skia строка 16/24 сохраняет шаг 24. Знаки, которых нет в шрифте проекта,
подбирает система.

Конечные paint bounds учитывают marks и эффекты; Skia измеряет их записью без
растеризации один раз на изменённый переполненный paragraph/style. Кеш не
содержит native Picture. Пустое пространство вместо ink и «бесконечные» clip
координаты не служат заменой этому измерению. Android использует native painter.

Пользовательское семейство сохраняет нативную раскладку абзаца. Системный
fallback с более высокими метриками также сохраняет необходимую высоту;
авторский linebox не должен скрывать его переполнение. `onTextLayout`
возвращает underlying `TextLayoutResult`: его `firstBaseline` нельзя
использовать как переносимую точку рисования глифов.

В `components.json` поле `$textStyle` задаёт роль целиком. Общий модуль
[components.ts](../../packages/tokens/src/components.ts) разворачивает её
в кегль, интерлиньяж, насыщенность и трекинг для Web и Compose.
В опубликованном `@labpics/ui-tokens/components.json` эти поля уже числовые.
У Kbd они лежат в `sizes.s` и `sizes.l`.

## Плавная шкала

Существующие `fontSize`, `lineHeight`, `letterSpacing` и соответствующие
`--lab-*-md/xl/…` сохраняют прежний API и значения. Это настраиваемая плавная
шкала для композиции приложения. Её эвристики трекинга и интерлиньяжа
не воспроизводят авторские роли. Настройка `basePx` или модульных отношений
изменяет эту шкалу; точные роли компонентов от неё не зависят.
Имена шагов и весов настраиваемой шкалы могут совпадать с именами авторских
ролей (`body`, `headline`): CSS-префиксы и DTCG-группы у них раздельные.
Повторное объявление одной и той же метрики компонента остаётся ошибкой.

У fluid-токена нет единственного кегля. Его DTCG-скаляр сохраняет широкий якорь
ради совместимости, а `$extensions` содержит границы и формулу. Нельзя брать
этот скаляр как размер авторского заголовка в Compose.

Допуск на один межбуквенный интервал не доказывает совпадение текста:
ошибка накапливается по длине строки. Проверки сравнивают ширину целой строки
со стилем сохранённого источника и отдельно проходят реальный Choicebox.

Формат составного стиля следует
[DTCG 2025.10, Typography](https://www.designtokens.org/tr/2025.10/format/#typography).
Исходный дизайн — [Lab UI v2.1](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1).
