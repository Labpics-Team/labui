package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusGroup
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.focus.*
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.key.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.datetime.DateTimeUnit
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.TimeZone
import kotlinx.datetime.minus
import kotlinx.datetime.plus
import kotlinx.datetime.todayIn
import kotlin.time.Clock

public enum class LabCalendarSize { Small, Medium }
public enum class LabDateSelectionMode { Single, Range }

/** Localized labels are data; date arithmetic remains date-only. Weekdays start Monday. */
@Immutable
public data class LabCalendarStrings(
    val months: List<String>, val weekdays: List<String>, val weekdaysShort: List<String>,
    val previous: String, val next: String, val choose: String, val clear: String,
    val empty: String, val invalid: String, val events: String,
    val start: String = "Start date", val end: String = "End date",
) {
    init { require(months.size == 12 && weekdays.size == 7 && weekdaysShort.size == 7) }
    public fun date(date: LocalDate): String = "${weekdays[date.dayOfWeek.ordinal]}, ${date.day} ${months[date.month.ordinal]} ${date.year}"
    public companion object {
        public val English: LabCalendarStrings = LabCalendarStrings(
            listOf("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"),
            listOf("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"),
            listOf("Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"),
            "Previous month", "Next month", "Choose date", "Clear dates", "No date selected", "Choose an available date range.", "Events",
        )
        public val Russian: LabCalendarStrings = LabCalendarStrings(
            listOf("Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"),
            listOf("Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"),
            listOf("Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"),
            "Предыдущий месяц", "Следующий месяц", "Выбрать дату", "Очистить даты", "Дата не выбрана", "Выберите доступный диапазон дат.", "События", "Начальная дата", "Конечная дата",
        )
    }
}
internal val CalendarMinimum = LocalDate(1, 1, 1)
internal val CalendarMaximum = LocalDate(9999, 12, 31)
internal fun calendarBoundsValid(min: LocalDate?, max: LocalDate?): Boolean =
    (min == null || min in CalendarMinimum..CalendarMaximum) &&
        (max == null || max in CalendarMinimum..CalendarMaximum) &&
        (min == null || max == null || min <= max)
internal fun calendarAvailable(date: LocalDate, min: LocalDate?, max: LocalDate?, unavailable: Set<LocalDate>): Boolean =
    calendarBoundsValid(min, max) && date >= (min ?: CalendarMinimum) && date <= (max ?: CalendarMaximum) && date !in unavailable
internal fun calendarSelection(value: List<LocalDate>, mode: LabDateSelectionMode, min: LocalDate?, max: LocalDate?, unavailable: Set<LocalDate>): List<LocalDate> {
    if (!calendarBoundsValid(min, max)) return emptyList()
    val dates = value.take(if (mode == LabDateSelectionMode.Range) 2 else 1)
    if (dates.any { !calendarAvailable(it, min, max, unavailable) }) return emptyList()
    val ordered = if (mode == LabDateSelectionMode.Range) dates.sorted() else dates
    if (ordered.size == 2 && unavailable.any { it >= ordered[0] && it <= ordered[1] }) return emptyList()
    return ordered
}
internal fun calendarWeeks(month: LocalDate, firstDayOfWeek: DayOfWeek): List<List<LocalDate>> {
    val first = LocalDate(month.year, month.month, 1)
    val offset = (first.dayOfWeek.ordinal - firstDayOfWeek.ordinal + 7) % 7
    val start = first.minus(offset, DateTimeUnit.DAY)
    return List(6) { week -> List(7) { day -> start.plus(week * 7 + day, DateTimeUnit.DAY) } }
}

/** Controlled calendar. Empty selection and excluded days never imply a date. */
@Composable
public fun LabCalendar(
    value: List<LocalDate>, onValueChange: (List<LocalDate>) -> Unit,
    modifier: Modifier = Modifier,
    selectionMode: LabDateSelectionMode = LabDateSelectionMode.Single,
    minDate: LocalDate? = null, maxDate: LocalDate? = null,
    unavailableDates: Set<LocalDate> = emptySet(), initialFocusedDate: LocalDate? = null,
    firstDayOfWeek: DayOfWeek = DayOfWeek.SUNDAY,
    size: LabCalendarSize = LabCalendarSize.Medium,
    disabled: Boolean = false, readOnly: Boolean = false,
    indicators: Map<LocalDate, Int> = emptyMap(), label: String = "Calendar",
    strings: LabCalendarStrings = LabCalendarStrings.English,
    material: LabMaterial = LabMaterial.Acrylic,
    onFocusChange: ((LocalDate) -> Unit)? = null,
    autoFocus: Boolean = false,
) {
    val validBounds = calendarBoundsValid(minDate, maxDate)
    val lower = if (validBounds) minDate ?: CalendarMinimum else CalendarMinimum
    val upper = if (validBounds) maxDate ?: CalendarMaximum else CalendarMaximum
    val disabledAll = disabled || !validBounds
    val selectedDates = calendarSelection(value, selectionMode, minDate, maxDate, unavailableDates)
    var focused by remember { mutableStateOf((initialFocusedDate ?: selectedDates.firstOrNull() ?: Clock.System.todayIn(TimeZone.UTC)).coerceIn(lower, upper)) }
    var pendingFocus by remember { mutableStateOf(false) }
    var gridHasFocus by remember { mutableStateOf(false) }
    var selectionError by remember { mutableStateOf(false) }
    val activeFocus = remember { FocusRequester() }
    LaunchedEffect(autoFocus) { if (autoFocus && !disabledAll) pendingFocus = true }
    LaunchedEffect(lower, upper) { focused = focused.coerceIn(lower, upper) }
    LaunchedEffect(value) { selectionError = false }
    LaunchedEffect(focused, pendingFocus) {
        if (pendingFocus) { activeFocus.requestFocus(); pendingFocus = false }
    }
    val scale = LocalDensity.current.fontScale
    val metrics = if (size == LabCalendarSize.Small) LabComponents.CalendarS else LabComponents.CalendarM
    val colors = LocalLabTheme.current.colors
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val month = LocalDate(focused.year, focused.month, 1)
    val weeks = remember(month, firstDayOfWeek) { calendarWeeks(month, firstDayOfWeek) }
    val shape = RoundedCornerShape((LabComponents.CalendarRadius * scale).dp)
    val title = "${strings.months[month.month.ordinal]}, ${month.year}"
    fun move(date: LocalDate, focus: Boolean) {
        val next = date.coerceIn(lower, upper)
        focused = next; pendingFocus = focus; onFocusChange?.invoke(next)
    }
    fun choose(date: LocalDate) {
        if (disabledAll || readOnly || !calendarAvailable(date, minDate, maxDate, unavailableDates)) return
        val proposed = if (selectionMode == LabDateSelectionMode.Range && selectedDates.size == 1) listOf(selectedDates[0], date).sorted() else listOf(date)
        val next = calendarSelection(proposed, selectionMode, minDate, maxDate, unavailableDates)
        if (next.size != proposed.size) { selectionError = true; return }
        selectionError = false; move(date, false); onValueChange(next)
    }
    val root = modifier.width((metrics.width * scale).dp)
        .semantics { contentDescription = label; isTraversalGroup = true }
        .onPreviewKeyEvent { event ->
            if (event.type != KeyEventType.KeyDown || !gridHasFocus || disabledAll) false else {
                val column = (focused.dayOfWeek.ordinal - firstDayOfWeek.ordinal + 7) % 7
                val next = when (event.key) {
                    Key.DirectionLeft -> focused.plus(if (rtl) 1 else -1, DateTimeUnit.DAY)
                    Key.DirectionRight -> focused.plus(if (rtl) -1 else 1, DateTimeUnit.DAY)
                    Key.DirectionUp -> focused.minus(7, DateTimeUnit.DAY)
                    Key.DirectionDown -> focused.plus(7, DateTimeUnit.DAY)
                    Key.MoveHome -> focused.minus(column, DateTimeUnit.DAY)
                    Key.MoveEnd -> focused.plus(6 - column, DateTimeUnit.DAY)
                    Key.PageUp -> focused.minus(if (event.isShiftPressed) 12 else 1, DateTimeUnit.MONTH)
                    Key.PageDown -> focused.plus(if (event.isShiftPressed) 12 else 1, DateTimeUnit.MONTH)
                    else -> null
                }
                if (next == null) false else { move(next, true); true }
            }
        }
    LabSurface(LabComponents.CalendarMaterial, root, material, shape,
        strokeWidth = (LabComponents.CalendarStroke * scale).dp, strokeColor = colors[LabComponents.CalendarRolesBorder]) {
        Column {
            Row(Modifier.fillMaxWidth().height((metrics.headerHeight * scale).dp)
                .clip(RoundedCornerShape(topStart = (LabComponents.CalendarRadius * scale).dp, topEnd = (LabComponents.CalendarRadius * scale).dp))
                .background(colors[LabComponents.CalendarRolesHeader]).padding(horizontal = (metrics.padding * scale).dp),
                horizontalArrangement = Arrangement.spacedBy((LabComponents.CalendarGap * scale).dp), verticalAlignment = Alignment.CenterVertically) {
                if (size == LabCalendarSize.Small) CalendarNav(strings.previous, month > LocalDate(lower.year, lower.month, 1) && !disabledAll,
                    metrics, scale, 0f, rtl) { move(focused.minus(1, DateTimeUnit.MONTH), false) }
                LabText(title, Modifier.weight(1f).semantics { heading(); liveRegion = LiveRegionMode.Polite },
                    LabType.body().withTypography(fontSize = metrics.titleFontSize.sp, lineHeight = metrics.titleLineHeight.sp,
                        fontWeight = FontWeight(metrics.titleFontWeight.toInt()), letterSpacing = metrics.titleLetterSpacing.sp,
                        color = colors[LabComponents.CalendarRolesLabel]).copy(textAlign = if (size == LabCalendarSize.Small) TextAlign.Center else TextAlign.Start))
                if (size == LabCalendarSize.Medium) CalendarNav(strings.previous, month > LocalDate(lower.year, lower.month, 1) && !disabledAll,
                    metrics, scale, -90f, false) { move(focused.minus(1, DateTimeUnit.MONTH), false) }
                CalendarNav(strings.next, month < LocalDate(upper.year, upper.month, 1) && !disabledAll,
                    metrics, scale, if (size == LabCalendarSize.Small) 180f else 90f, size == LabCalendarSize.Small && rtl) { move(focused.plus(1, DateTimeUnit.MONTH), false) }
            }
            Column(Modifier.fillMaxWidth().padding(start = (metrics.padding * scale).dp, end = (metrics.padding * scale).dp,
                top = (metrics.top * scale).dp, bottom = (metrics.padding * scale).dp)) {
                Row(Modifier.fillMaxWidth()) {
                    for (index in 0..6) {
                        val weekday = (firstDayOfWeek.ordinal + index) % 7
                        Box(Modifier.weight(1f).aspectRatio(1f).semantics { contentDescription = strings.weekdays[weekday] }, contentAlignment = Alignment.Center) {
                            LabText(strings.weekdaysShort[weekday], Modifier.clearAndSetSemantics {},
                                LabType.body().withTypography(fontSize = metrics.weekdayFontSize.sp, lineHeight = metrics.weekdayLineHeight.sp,
                                    fontWeight = FontWeight(LabComponents.CalendarFontWeight.toInt()), color = colors[LabComponents.CalendarRolesWeekday], letterSpacing = 0.sp))
                        }
                    }
                }
                Column(Modifier.fillMaxWidth().onFocusChanged { gridHasFocus = it.hasFocus }.focusGroup()
                    .semantics { collectionInfo = CollectionInfo(6, 7) }) {
                    weeks.forEachIndexed { row, week -> Row(Modifier.fillMaxWidth()) {
                        week.forEachIndexed { column, date -> key(date) {
                            val inMonth = date.month == month.month && date.year == month.year
                            val available = inMonth && calendarAvailable(date, minDate, maxDate, unavailableDates)
                            val inRange = selectedDates.size == 2 && date >= selectedDates[0] && date <= selectedDates[1]
                            val selected = date in selectedDates || inRange
                            CalendarDay(date, Modifier.weight(1f).aspectRatio(1f)
                                .then(if (date == focused) Modifier.focusRequester(activeFocus) else Modifier)
                                .focusProperties { canFocus = date == focused && !disabledAll }
                                .semantics { collectionItemInfo = CollectionItemInfo(row, 1, column, 1) },
                                !disabledAll, available && !readOnly, selected && inMonth, inRange,
                                selectedDates.firstOrNull() == date, selectedDates.lastOrNull() == date,
                                indicators[date]?.coerceIn(0, LabComponents.CalendarDotsMax.toInt()) ?: 0,
                                metrics, scale, strings) { choose(date) }
                        } }
                    } }
                }
                if (selectionError) LabText(strings.invalid, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, LabType.caption().copy(color = colors["label-danger"]))
            }
        }
    }
}

@Composable
private fun CalendarNav(label: String, enabled: Boolean, metrics: LabCalendarMetrics, scale: Float,
    rotation: Float, rtl: Boolean, onClick: () -> Unit) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val focused by interactions.collectIsFocusedAsState()
    val shape = RoundedCornerShape((metrics.controlRadius * scale).dp)
    val color = colors[if (enabled) LabComponents.CalendarRolesWeekday else LabComponents.CalendarRolesDisabled]
    Box(Modifier.size((metrics.control * scale).dp)
        .background(if (hovered && enabled) colors[LabComponents.CalendarRolesHover] else Color.Transparent, shape)
        .border((LabComponents.CalendarStroke * scale).dp, colors[LabComponents.CalendarRolesBorder], shape)
        .drawWithContent { drawContent(); if (focused) drawRoundRect(colors[LabComponents.CalendarRolesFocus],
            cornerRadius = CornerRadius((metrics.controlRadius * scale).dp.toPx()), style = Stroke((LabTokens.FocusRingWidth * scale).dp.toPx())) }
        .clickable(enabled = enabled, interactionSource = interactions, indication = null, role = Role.Button, onClick = onClick)
        .semantics { contentDescription = label }, contentAlignment = Alignment.Center) {
        Canvas(Modifier.size((LabComponents.CalendarIcon * scale).dp).clearAndSetSemantics {}) {
            withTransform({
                rotate(rotation)
                if (rtl) { translate(size.width, 0f); scale(-1f, 1f, Offset.Zero) }
                scale(size.width / LabComponents.PaginationGlyphsChevronViewBox, size.height / LabComponents.PaginationGlyphsChevronViewBox, Offset.Zero)
                translate(LabComponents.PaginationGlyphsChevronX, LabComponents.PaginationGlyphsChevronY)
            }) { drawPath(LabComponents.PaginationGlyphsChevronPath, color) }
        }
    }
}

@Composable
private fun CalendarDay(date: LocalDate, modifier: Modifier, interactive: Boolean, available: Boolean,
    selected: Boolean, inRange: Boolean, first: Boolean, last: Boolean, indicators: Int,
    metrics: LabCalendarMetrics, scale: Float, strings: LabCalendarStrings, onClick: () -> Unit) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val focused by interactions.collectIsFocusedAsState()
    val radius = (metrics.cellRadius * scale).dp
    val shape = if (inRange) RoundedCornerShape(
        topStart = if (first) radius else 0.dp, bottomStart = if (first) radius else 0.dp,
        topEnd = if (last) radius else 0.dp, bottomEnd = if (last) radius else 0.dp,
    ) else RoundedCornerShape(radius)
    val fill = when { selected -> colors[LabComponents.CalendarRolesActive]; hovered && available -> colors[LabComponents.CalendarRolesHover]; else -> Color.Transparent }
    val color = colors[when { selected -> LabComponents.CalendarRolesInverted; !available || !interactive -> LabComponents.CalendarRolesDisabled; else -> LabComponents.CalendarRolesLabel }]
    Box(modifier.background(fill, shape)
        .drawWithContent { drawContent(); if (focused) drawRoundRect(colors[LabComponents.CalendarRolesFocus],
            cornerRadius = CornerRadius(radius.toPx()), style = Stroke((LabTokens.FocusRingWidth * scale).dp.toPx())) }
        .clickable(enabled = interactive, interactionSource = interactions, indication = null, role = Role.Button) { if (available) onClick() }
        .semantics {
            this.selected = selected
            if (!available || !interactive) disabled()
            contentDescription = strings.date(date) + if (indicators > 0) ", ${strings.events}: $indicators" else ""
        }, contentAlignment = Alignment.Center) {
        LabText(date.day.toString(), Modifier.clearAndSetSemantics {},
            LabType.body().withTypography(fontSize = metrics.fontSize.sp, lineHeight = metrics.lineHeight.sp,
                fontWeight = FontWeight(LabComponents.CalendarFontWeight.toInt()), color = color, letterSpacing = 0.sp))
        if (indicators > 0) Row(Modifier.align(Alignment.BottomCenter).padding(bottom = (LabComponents.CalendarDotsBottom * scale).dp)
            .width((LabComponents.CalendarDotsWidth * scale).dp).clearAndSetSemantics {}, horizontalArrangement = Arrangement.Center) {
            repeat(indicators) {
                Box(Modifier.size((LabComponents.CalendarDotsDiameter * scale).dp).background(
                    if (selected) color else colors[LabComponents.CalendarRolesWeekday], RoundedCornerShape(50)))
            }
        }
    }
}
