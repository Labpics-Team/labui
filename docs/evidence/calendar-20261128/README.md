# Calendar / DatePicker — проверка реализации

Источник — [Calendar/Mini, Medium](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1), страница Calendar `6091:4097`. Измерения находятся в `source.json`; единый профиль — `packages/tokens/src/components.json`, ключ `calendar`. Small: 320×364, Medium: 400×472, шесть недель, радиус 24. Числа дней вычисляются календарной библиотекой: статический пример Figma с подписью May 2025 сдвинут на один день относительно настоящего календаря.

Поддержанное поведение — Zag Date Picker 1.41.2 и его date-only `CalendarDate`; Compose — публичный `kotlinx.datetime.LocalDate` 0.8.0. Диапазон публичных дат: 0001-01-01…9999-12-31. Нет неявного преобразования в timestamp или выбора текущей даты вместо пустого значения. Неверные границы выключают взаимодействие; интервал через недоступный день отклоняется целиком.

## Выполнено 2026-11-28

- Core `node node_modules/vitest/vitest.mjs run test/calendar.test.ts --maxWorkers 1`: **8/8**. Реальные даты и високосный год, пустое значение, границы, запрет недоступных дней, первичный SSR с 42 ячейками, выбранностью, доступными названиями и одним Tab-переходом, значения полей до гидрации.
- Core `node node_modules/typescript/bin/tsc --noEmit -p packages/core/tsconfig.typecheck.json`: прошёл.
- `apps/docs/tests/calendar.spec.ts` в Chromium: **8 поведенческих сценариев прошли**, затем **2/2 Axe WCAG 2 A/AA + 2.1 AA**. Проверены оба рендерера, геометрия, controlled-отказ, клавиатура, недоступный день внутри диапазона, реальный ввод, top layer и возврат фокуса, FormData, отменённый и обычный reset, пустое обязательное значение, disabled fieldset.
- Axe выявил недостаточный контраст подписи кнопки открытия при наведении (4.48:1); кнопки действий используют существующий `label-primary`. Повторный проход не содержит нарушений.
- Независимое ревью нашло расхождение React `readOnly + required + []`: скрытому validation input не передавался `readOnly`. Исправлено; отдельные проверки Lit/React `form.checkValidity()` и невозможности выбора **2/2 прошли**.
- React общий typecheck на этом срезе блокировался текущими изменениями `action-menu.tsx`; ошибок Calendar/DatePicker не было. Итог общего typecheck требует повторения после интеграции.

Локальный browser-прогон использовал Vite с точечными source aliases Calendar/DatePicker и CSS, полученным из их же `styles.ts`; общие dist и чужие сборки не изменялись. Для штатной проверки после общей сборки: `pnpm --filter @labpics/ui-docs exec playwright test calendar.spec.ts`.

## Ещё требуется в общей проверке

- WebKit: локальный запуск остановился до первого теста из-за отсутствующих системных библиотек GTK/Graphene/WOFF2/Harfbuzz-ICU/Hyphen/Manette/GLES. Это ограничение среды, результат тестирования WebKit отсутствует.
- Compose: генерация общего профиля, `compileKotlinDesktop`, common tests и consumer test на рабочем native окружении. Исходники `CalendarContractTest.kt` и живой `CalendarBookingExample.kt` включены; локальная native сборка не утверждается.
- Обновлённые framework adapters и packed strict consumer выполняются общей доставкой после Core.

## Первоисточники решений

- [Zag Date Picker](https://zagjs.com/components/react/date-picker) — date-only арифметика, локаль, диапазоны и клавиатурная навигация.
- [WAI Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) — один Tab-переход в grid, движение фокуса и возврат к открывающему элементу.
- [Kotlin LocalDate](https://kotlinlang.org/api/kotlinx-datetime/kotlinx-datetime/kotlinx.datetime/-local-date/) — платформенный публичный контракт календарной даты.
- [kotlinx-datetime README](https://github.com/Kotlin/kotlinx-datetime/blob/master/README.md) — версия и совместимость с Kotlin.

## Final source integration check

After semantic HTML and draft-state refinements, the combined Calendar / Color Picker / File Upload Chromium suite passed **30/30**. Core and React source TypeScript passed, along with **15/15** contract/SSR cases. Biome passed without suppressions. The adjacent Lit and React PNGs show the final source renders. Full packed-framework acceptance and native Maven acceptance remain the integration workflow’s responsibility; this result does not claim them.
