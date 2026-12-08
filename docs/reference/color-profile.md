# Цветовой профиль LabUI

`@labpics/ui-colors` задаёт палитру и отношения ролей Lab UI v2.1.
Хроматические Tinted Badge описаны через `colorFamily` / `createColors`
из `@labpics/colors`. Остальной профиль и обработка наблюдений используют
`ProgramWireBuilderV2` → `compileProgramWire` → `updateObserved` →
`outputRgb` / `outputOpacity`.

`@labpics/ui-colors/program-source` предоставляет `prepareThemeProgram(theme, contrast)`
для генераторов native: wire-байты ABI v2, соответствие `slot → role`, alias/scalar
роли и исходный фон. Этот же граф компилирует web runtime. Подготовка не запускает
WASM; каждый вызов возвращает отдельный буфер байтов и неизменяемые метаданные.
Native-генератор сохраняет их в ресурсы библиотеки, а платформенный Colors host
читает цвет через `outputRgb`/`outputOpacity`. CSS не служит форматом обмена.
Нативный host читает снимок стандартных Tinted Badge, а не новый граф семейства:
версия ABI и способ обновления нативных тем не меняются.

## Источник и первый кадр

[labui.config.json](../../packages/colors/labui.config.json) — профиль:
именованные sRGB8-опоры, непрозрачность и ссылки между семантическими ролями.
`anchors.brand` задаёт цвет семейства для light, dark и increased contrast;
текст, заливки, границы и glow ссылаются на эту опору и сохраняют собственную
непрозрачность. Изменение одной опоры обновляет все связанные роли.
`roles` содержит общие определения, `themes` — различия тем.
Ссылка `@role` означает отношение, не копию вычисленного цвета.
[figma-reference.css](../../packages/colors/figma-reference.css) остаётся
независимым историческим снимком авторских цветов. Для материалов его неточная
непрозрачность заменена [живыми переменными Figma от 17 ноября 2026](../../packages/colors/test/fixtures/figma-material-colors-20261117.json):
Subtle 44%/56%, Soft 72%, Muted 80%, Base 96%/92%, Elevated 80%.
Непрозрачность не квантуется в sRGB8; 8-битное представление относится к RGB.

[Генератор](../../packages/colors/generate-contract.mjs) выпускает
`contract.css` из настоящих outputs Program. Его импорт даёт готовые темы
до JavaScript, WASM и hydration. Обычный `data-theme="light|dark"` работает
без runtime; отсутствие атрибута на документе учитывает `prefers-color-scheme`.
Для явного increased contrast область задаёт и `data-theme`, и
`data-contrast="more"`. `normal` сохраняет авторские primary и белую надпись
на акцентной заливке; он не обещает WCAG AA для каждой авторской пары.

`more` использует отдельные авторские IC-опоры для цветного текста,
поднимает непрозрачность лейблов и связывает нейтральную лестницу с primary.
Эти преобразования задаёт `profile.mjs`: непрозрачность текстовых ролей
становится равной 1, а `label-secondary`, `label-tertiary`, `label-quaternary`
и `border-strong` ссылаются на `label-primary` независимо от обычных значений
профиля.
Program выбирает primary между светлой и тёмной опорами с обязательным
WCAG 2.2 SC 1.4.3 на всех переданных подложках. Это ограничение primary,
не заявление о проверке всех состояний компонента, материала или страницы.
В обычном режиме для остального профиля WCAG остаётся report-only.

### Tinted Badge

Одна [декларация](../../packages/colors/authored-paints.mjs) сохраняет исходный
пигмент и непрозрачность подложки. Lab Colors выбирает одну родственную
подпись для двух мест применения: на `bg-primary` и `bg-secondary` с той же
полупрозрачной заливкой. Для штатной палитры проверяются 4.5:1 в normal и
7:1 в more. Снимок `badge-tints.generated.json` и начальные web/native
цвета получаются из этого решения, не редактируются вручную. Имена
`--lab-badge-*` по-прежнему одинаковы для Lit и React. Штатные Fill, neutral,
gray, static и disabled продолжают использовать авторские роли.

## Обновление области

```ts
import '@labpics/ui-colors/contract.css';
import { initializeColors, createThemeScope } from '@labpics/ui-colors/runtime';

await initializeColors();
const element = document.getElementById('theme-sample');
if (!element) throw new Error('Область темы не найдена');
const scope = createThemeScope(element, { onError: (error) => console.error(error) });
const result = scope.update({ theme: 'dark', contrast: 'normal' });

if (!result.ok) {
  // result.error описывает отказ; result.state — последнее применённое состояние.
}
// При удалении области:
scope.dispose();
```

`initializeColors` возвращает общий promise и принимает те же параметры,
что WASM init Colors. При переносе WASM сборщиком передайте
`{ module_or_path: wasmUrl }`; Vite-потребитель проверен с обычным `init()`.

`update` принимает `theme`, `contrast` и `backgrounds?: readonly [r,g,b][]`.
Подложки для `label-primary` — от 1 до 64 известных непрозрачных sRGB8-сценариев.
До первой явной передачи подложек используется фон текущего профиля.
Переданные приложением подложки сохраняются между обновлениями, включая смену
темы и контраста, пока приложение не передаст новые.
Видео, blur и произвольный DOM не объявляются измеренными.

`scope.update({ badgeBrand: '#a34600' })` заменяет опору `brand` только для
меток в этой web-области. Tinted проверяется на двух поверхностях профиля,
а в Fill надпись и знак подбираются вместе на новом непрозрачном пигменте.
Это не смена глобальных акцентных ролей и не обещание контраста на произвольном
материале. Опора сохраняется при смене темы; `badgeBrand: null` возвращает
авторские цвета. Некорректный ввод отклоняется без смены текущих цветов.

`createThemeScope` — область **Lab UI**, а не `attach` именованного API Colors.
Она синхронно соединяет результат `resolve({ palette })` для метки с остальными
ролями темы и публикует один stylesheet, в том числе внутри SVG. Если приложение
само вызывает `ui.attach` на другом HTML-элементе, используйте `await ui.attach(...)`
и `await view.update(...)`: меняйте сохранённые настройки только после `ok: true`.
`view.settled` ждёт уточнения уже принятого кадра, не заменяет проверку `ok`.

Первая тема наследуется по предкам, включая ShadowRoot и slot, затем по
предпочтению ОС. У каждого подключённого элемента своя Program-сессия.
Канонические wire-байты кешируются для четырёх структур профиля; при смене
темы или режима меняется активная Program-сессия. Смена `badgeBrand` передаёт
новый пигмент в модель SDK, не переписывая граф или подбирая RGB в Lab UI.

Все outputs считываются до изменения DOM. Они публикуются в локальном
stylesheet с селектором конкретной области, темы и контраста; inline-стили
приложения остаются его собственными. Runtime наблюдает только `data-theme`
и `data-contrast` подключённого элемента. `setTheme` и прямое изменение этих
атрибутов пересчитываются тем же путём до следующего кадра; обновление только
подложки использует текущие атрибуты, не возвращая прежнюю тему.

Отказ сохраняет CSS и `scope.state`, восстанавливает последние принятые
атрибуты, возвращается приложению и передаётся `onError`.
Соседние области не меняются. Runtime не сканирует документ и не запускает
кадровый цикл. `dispose()` отключает observer, освобождает WASM-сессию, удаляет
свой stylesheet и восстанавливает принадлежавшие подключению атрибуты,
сохраняя последующие изменения приложения. Исходные атрибуты запоминаются
перед первой успешной записью, поэтому изменения приложения между созданием
scope и первым update сохраняются. Повторный `dispose()` допустим.

Кнопки и метки страницы `colors.html` приходят с серверным Declarative Shadow DOM,
сгенерированным из исходной разметки страницы. Hydration hook Lit загружается
перед динамическим импортом компонента: гидрация использует исходный DOM-узел
и сохраняет оформление и геометрию первого кадра.
При сохранении страницы в BFCache область остаётся активной для возврата
к странице; завершение по `pagehide` освобождает её только при `persisted=false`.

## Проверки и границы

[Program-тесты](../../packages/colors/test/program.test.mjs) проверяют
авторские значения обеих тем, полярность, отказ и последующее восстановление
на реальном npm WASM. [Браузерный сценарий](../../apps/docs/tests/colors.spec.ts)
проверяет первый кадр без JS, тот же DOM-узел и геометрию после hydration,
масштаб 100/200%, настоящий Button, ShadowRoot, внешнюю смену атрибутов,
неизменность соседней области и освобождение ресурсов. Регрессионные проверки
`resolveTheme` и его принудительного изменения authored colors заменены этим
контрактом; локальная копия цветовой математики удалена.

Источники: [Colors npm](https://www.npmjs.com/package/@labpics/colors),
[Декларативный API](https://github.com/Labpics-Team/lab-colors/pull/991),
[Lit и CSS custom properties](https://lit.dev/docs/components/styles/#theming),
[Lit SSR hydration](https://lit.dev/docs/ssr/client-usage/),
[Lab UI v2.1](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1).
