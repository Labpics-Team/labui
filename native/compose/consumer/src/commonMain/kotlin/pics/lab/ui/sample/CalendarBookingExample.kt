package pics.lab.ui.sample

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.*
import androidx.compose.ui.unit.dp
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import pics.lab.ui.*

/** The selected dates change an actual research booking summary. */
@Composable
fun CalendarBookingExample() {
    var dates by remember { mutableStateOf(emptyList<LocalDate>()) }
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        LabDatePicker(dates, { dates = it }, "Период исследования",
            selectionMode = LabDateSelectionMode.Range,
            minDate = LocalDate(2025, 5, 1), maxDate = LocalDate(2025, 6, 30),
            initialFocusedDate = LocalDate(2025, 5, 15),
            unavailableDates = setOf(LocalDate(2025, 5, 20)),
            firstDayOfWeek = DayOfWeek.MONDAY, strings = LabCalendarStrings.Russian)
        LabText(when (dates.size) {
            0 -> "Период не выбран"
            1 -> "Начало: ${dates[0]}; выберите окончание"
            else -> "Исследование: ${dates[0]} — ${dates[1]}"
        })
    }
}
