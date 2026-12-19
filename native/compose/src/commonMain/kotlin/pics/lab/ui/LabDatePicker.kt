package pics.lab.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.input.key.*
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate

/** ISO editors and a platform dialog containing the authored Calendar surface. */
@Composable
public fun LabDatePicker(
    value: List<LocalDate>, onValueChange: (List<LocalDate>) -> Unit, label: String,
    modifier: Modifier = Modifier,
    selectionMode: LabDateSelectionMode = LabDateSelectionMode.Single,
    minDate: LocalDate? = null, maxDate: LocalDate? = null,
    unavailableDates: Set<LocalDate> = emptySet(), initialFocusedDate: LocalDate? = null,
    firstDayOfWeek: DayOfWeek = DayOfWeek.SUNDAY,
    size: LabCalendarSize = LabCalendarSize.Medium,
    disabled: Boolean = false, readOnly: Boolean = false,
    indicators: Map<LocalDate, Int> = emptyMap(),
    strings: LabCalendarStrings = LabCalendarStrings.English,
    material: LabMaterial = LabMaterial.Acrylic,
    open: Boolean? = null, defaultOpen: Boolean = false, onOpenChange: ((Boolean) -> Unit)? = null,
) {
    val selected = calendarSelection(value, selectionMode, minDate, maxDate, unavailableDates)
    val effectiveDisabled = disabled || !calendarBoundsValid(minDate, maxDate)
    val range = selectionMode == LabDateSelectionMode.Range
    val fields = remember { List(2) { TextFieldState() } }
    var error by remember { mutableStateOf<String?>(null) }
    var localOpen by remember { mutableStateOf(defaultOpen) }
    val expanded = (open ?: localOpen) && !effectiveDisabled && !readOnly
    val trigger = remember { FocusRequester() }
    var previouslyOpen by remember { mutableStateOf(false) }
    LaunchedEffect(expanded) {
        if (!expanded && previouslyOpen) trigger.requestFocus()
        previouslyOpen = expanded
    }
    fun restoreEditors() {
        fields.forEachIndexed { index, state -> state.edit { replace(0, length, selected.getOrNull(index)?.toString() ?: "") } }
    }
    LaunchedEffect(selected, range) { restoreEditors(); error = null }
    fun setExpanded(next: Boolean) {
        if (next && (effectiveDisabled || readOnly)) return
        if (open == null) localOpen = next
        onOpenChange?.invoke(next)
    }
    fun accept(next: List<LocalDate>) {
        if (effectiveDisabled || readOnly) return
        val accepted = calendarSelection(next, selectionMode, minDate, maxDate, unavailableDates)
        if (accepted.size != next.size) { error = strings.invalid; return }
        error = null
        if (accepted != selected) onValueChange(accepted)
    }
    fun commit() {
        if (effectiveDisabled || readOnly) return
        val text = fields.take(if (range) 2 else 1).map { it.text.toString().trim() }
        if (text.all { it.isEmpty() }) { accept(emptyList()); restoreEditors(); return }
        val dates = text.map { raw ->
            if (!Regex("\\d{4}-\\d{2}-\\d{2}").matches(raw)) null
            else runCatching { LocalDate.parse(raw) }.getOrNull()
        }
        if (dates.any { it == null }) { error = strings.invalid; return }
        val accepted = calendarSelection(dates.filterNotNull(), selectionMode, minDate, maxDate, unavailableDates)
        if (accepted.size != dates.size) { error = strings.invalid; return }
        accept(accepted); restoreEditors()
    }
    val fieldSize = if (size == LabCalendarSize.Small) LabControlSize.Small else LabControlSize.Medium
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LabComponents.CalendarGap.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(LabComponents.CalendarGap.dp)) {
            repeat(if (range) 2 else 1) { index ->
                var hadFocus by remember { mutableStateOf(false) }
                LabInput(fields[index], if (range) if (index == 0) strings.start else strings.end else label,
                    Modifier.weight(1f).onFocusChanged { state ->
                        if (hadFocus && !state.hasFocus) commit()
                        hadFocus = state.hasFocus
                    }.onPreviewKeyEvent { event ->
                        if (event.type == KeyEventType.KeyDown && event.key == Key.Enter) { commit(); true } else false
                    }, enabled = !effectiveDisabled, readOnly = readOnly, placeholder = "YYYY-MM-DD", error = if (index == 0) error else null,
                    size = fieldSize, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Ascii))
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LabComponents.CalendarGap.dp)) {
            LabButton(strings.choose, { setExpanded(true) }, Modifier.focusRequester(trigger),
                intent = LabIntent.Neutral, kind = LabButtonKind.Border, size = fieldSize, enabled = !effectiveDisabled && !readOnly)
            LabButton(strings.clear, { accept(emptyList()); restoreEditors() }, intent = LabIntent.Neutral,
                kind = LabButtonKind.Ghost, size = fieldSize, enabled = !effectiveDisabled && !readOnly && selected.isNotEmpty())
        }
        if (selected.isEmpty()) LabText(strings.empty, style = LabType.caption())
    }
    if (expanded) LabModal(onDismissRequest = { setExpanded(false) }) {
        LabCalendar(selected, { next ->
            accept(next)
            if (next.size == (if (range) 2 else 1)) setExpanded(false)
        }, selectionMode = selectionMode, minDate = minDate, maxDate = maxDate,
            unavailableDates = unavailableDates, initialFocusedDate = initialFocusedDate ?: selected.firstOrNull(),
            firstDayOfWeek = firstDayOfWeek, size = size, indicators = indicators, label = label,
            strings = strings, material = material, autoFocus = true)
    }
}
