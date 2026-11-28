# Menu, Dock, DataTable: WebKit qualification

Исходное дерево: `dba61aa94ae1934299c8b7004d740abea1591555`, PR #255.
Проверка: 28 ноября 2026 года, Windows, Node 22.22.0, официальный Playwright
1.55.1, Chromium 140.0.7339.186 и WebKit 26.0. Axe Playwright 4.12.1.

Три настоящие страницы `_fixtures/navigation.html`, `_fixtures/data-table.html`
и `_fixtures/compositions.html` собраны Vite в отдельный временный каталог
с публичными `dist` пакетов. Source aliases и изменения SDK не использовались.
На Windows переданы HTML, JS, CSS, все исходные font/image assets и неизменённые
Playwright specs. Страницы обслуживались обычным локальным HTTP-сервером.

## Установленные причины

| Сценарий | До изменения | Различающий опыт и решение |
| --- | --- | --- |
| Lit Menu, шесть сценариев | WebKit role locator возвращает две кнопки Commands | Fallback имеет rect 0×0 и `isVisible=false`. ARIA snapshot содержит одну кнопку; Tab проходит через trigger один раз. Фильтр `visible:true` выбирает реальный доступный для действия trigger. SDK не изменён. |
| React Dock, 390 px | Документ шириной 408 px; внутренняя колонка fixture 380 px внутри section 342 px | `grid-template-columns:minmax(0,1fr)` у оболочки даёт колонку 342 px и overflow документа 0. Существующий Dock сам переключает свою прокрутку в `auto`. |
| DataTable, 320 px | Документ 323 px; колонка и пара «Фильтр + input» 299.171875 px внутри section 272 px | Явная колонка 272 px плюс сжимаемые label/input дают overflow 0. Только одна из этих правок оставляет переполнение. Правило section ограничено оболочками `main>section`, чтобы не менять внутренний scrollport React Table. |
| Compositions, dark | Две нативные кнопки «Сначала»: foreground #fff, UA background #c0c0c0, Axe contrast 1.81 | Использованы существующие LabButton/Button neutral/border; светлая и тёмная темы проходят прежний полный Axe анализ. |

`browser-observations.json` сохраняет исходные размеры, различающие опыты,
ARIA snapshot и точные Axe targets. Ограничения переполнения, размеры строк,
проверки отказа controlled updates, меню, клавиатуры, локальной прокрутки и Axe
не ослаблены. Добавлены проверки границ scrollport относительно контейнера,
единственного trigger в ARIA snapshot и Tab-порядке, удаления slotted LabButton,
возврата fallback и замены обычной кнопкой.

### Почему Menu SDK остался прежним

[Lit описывает стандартное правило fallback](https://lit.dev/docs/components/shadow-dom/#specifying-slot-fallback-content):
при назначенном содержимом fallback не рисуется. Это подтверждено геометрией
и клавиатурой в обеих проверенных реализациях браузера.

В официальном установленном `playwright-core@1.55.1` проверены
`lib/generated/injectedScriptSource.js`, функции
`isElementStyleVisibilityVisible` и
`belongsToDisplayNoneOrAriaHiddenOrNonSlotted`.
[Исходник этой версии domUtils](https://github.com/microsoft/playwright/blob/v1.55.1/packages/injected/src/domUtils.ts)
отключает `checkVisibility` в WebKit;
[roleUtils](https://github.com/microsoft/playwright/blob/v1.55.1/packages/injected/src/roleUtils.ts)
в резервном обходе не исключает вытесненный fallback slot. Поэтому role lookup
и построение ARIA snapshot дают разные результаты. Сам WebKit здесь также
возвращает `checkVisibility=true` для fallback размером 0×0.

Использован [штатный Playwright visibility filter](https://playwright.dev/docs/locators#matching-only-visible-elements),
одинаковый для всех браузеров. Дополнительный тест сохраняет независимую
проверку ARIA snapshot и реального Tab-порядка. Это DOM/keyboard evidence,
а не заявление о ручной проверке скринридером.

### Сортировка и нативная политика фокуса

В Windows WebKit обнаружились ещё два падения существующих тестов таблицы:
они ожидали фокус после клика на кнопку сортировки. Изолированный обычный
`<button>` без SDK показывает то же поведение: даже после `focus()` клик
переводит фокус в body. Chromium сохраняет фокус кнопки.
[HTML различает programmatic, sequential и click focusability](https://html.spec.whatwg.org/multipage/interaction.html#focusable-area)
и оставляет click focusability платформе.

Теперь существующий тест проверяет сохранение клавиатурного фокуса после Enter,
а затем отдельно подтверждает мышью принятое направление и порядок строк.
Проверка `toBeFocused` сохранена; мышиная активация также остаётся проверенной.

## Результат проверок

Подтверждены **78 уникальных сценариев**: 39 WebKit и 39 Chromium, без retries
и skips. Navigation + Compositions дали 60/60 в общем прогоне; после исправления
платформенного допущения фокуса весь DataTable повторён отдельно — 18/18.
`test-results.json` сохраняет реальные три прогона, в том числе исходные ошибки,
и объединяет только последние результаты соответствующих сценариев.

Исходные девять CI-падений воспроизведены, затем устранены. В итоговом измерении
обе страницы имеют overflow документа 0, а Axe violations пусты в обоих браузерах.
Локальный docs typecheck, Biome и `git diff --check` также прошли. Самостоятельный
случай `repro.mjs` выполнен в обеих Windows-реализациях браузера и в Linux Chromium.

## Повторение

Самостоятельный случай Menu и нативного button, без Lab UI:

```sh
node docs/evidence/navigation-20261128/repro.mjs
```

Настоящие компоненты и их контрольные сценарии:

```sh
pnpm --filter @labpics/ui-docs exec playwright test navigation.spec.ts data-table.spec.ts compositions.spec.ts --project=webkit --project=chromium
pnpm --filter @labpics/ui-docs exec tsc --noEmit --pretty false
```

Для оболочек применены обычные правила
[явного размера Grid tracks](https://www.w3.org/TR/css-grid-2/#auto-tracks)
и [минимального размера Flex items](https://www.w3.org/TR/css-flexbox-1/#min-size-auto).
Ни browser-specific веток, ни новых таймаутов, ни skip не добавлено.
