# Оверлеи Compose

`LabDialog`, `LabAlertDialog`, `LabPopover` и `LabTooltip` используют Compose UI Dialog/Popup и собственные поверхности Lab UI. Material 3 не участвует в геометрии, типографике, цветах или поведении.

Размещайте поверхности внутри `LabTheme` и `LabScene`. Нативное окно отвечает за изоляцию модального содержимого, системную клавиатуру и Back. Состояние `open` остаётся у приложения: `onDismissRequest` — запрос закрытия, который можно принять или отклонить.

## Dialog и Alert Dialog

У Dialog обязательно видимое название. `initialFocus` позволяет выбрать первый контроль; `returnFocus` возвращает фокус на исходное действие после принятого закрытия. Передайте `FocusRequester` реальной кнопке через её `Modifier.focusRequester`.

Alert Dialog первоначально фокусирует отмену. Подтверждение не закрывает окно самостоятельно. При `busy` оба действия отключены. Щелчок по фону не отменяет подтверждение; Escape/Back отменяют, если операция не занята.

Содержимое ограничено видимой областью, учитывает безопасные отступы и IME, длинное содержимое прокручивается. Размеры S/M/L следуют существующему web-контракту оверлеев и общим пространственным токенам.

## Popover

Передайте `anchor` с реальным контрольным элементом и примените полученный `Modifier` именно к нему. Он связывает возвращение фокуса с триггером. Popup остаётся отдельным верхним слоем внутри нативной композиции, поэтому работает внутри Dialog. Start/End учитывают направление письма; если места недостаточно, позиция меняется на противоположную и ограничивается видимой областью.

## Tooltip

Tooltip содержит только пояснение. Он появляется по hover с задержкой и сразу при фокусе, не перехватывает клавиатуру. Переход указателя на подсказку сохраняет её видимость; Escape из триггера скрывает её до следующего наведения или фокуса. Не помещайте внутрь действия и не делайте Tooltip единственным источником обязательных указаний.

## Авторская композиция Alert Dialog

Профиль `components["alert-dialog"]` в `packages/tokens/src/components.json` — единый
источник для Web и `LabComponents.AlertDialog*` в Compose. Узел Figma `6109:3720`
задаёт M: ширина 480, padding и промежуток между текстом и действиями 36, radius 24
с smoothing 0.6, центральная обводка 1. Заголовок 20/20, weight 600, tracking −0.33;
описание 16/24, tracking −0.25; промежуток между ними 12. Две равные кнопки 200 × 48
разделяет 8: Neutral Fill подтверждения, затем Neutral Tinted отмены. `danger`
переключает подтверждение на Danger Fill. S (384 / padding 24) и L (640 / padding 40)
— расширения для приложения. Высота следует содержимому; 260 — результат
исходного английского текста при M, а не фиксированное ограничение.

`LabSmoothCornerShape` использует Compose `Shape`/`Outline.Generic` и ту же
геометрию circular arc + cubic transitions, что Web material contour. Solid и
Acrylic сохраняют точный контур. В официальном Haze 2.1.0 Glass принимает только
`RoundedCornerShape`; поэтому для авторского smooth-контура запрос Glass явно
исполняется как Acrylic. Контур не заменяется круглым, а refraction не заявляется
поддержанной. GlassStyle создаётся только для поддерживаемого контура в ветке
Glass. При reduced transparency остаётся Solid. Continuous Glass optics пока
обозначены в upstream Unreleased; SDK не зависит от snapshot или собственного fork.

Источники: [Figma Alert Dialog](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1),
[Compose Shape](https://developer.android.com/develop/ui/compose/graphics/draw/shapes),
[Haze 2.1.0 Glass](https://chrisbanes.github.io/haze/2.1.0/effects/glass/),
[Haze Unreleased](https://chrisbanes.github.io/haze/dev/changelog/),
[WAI Alert Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/).
