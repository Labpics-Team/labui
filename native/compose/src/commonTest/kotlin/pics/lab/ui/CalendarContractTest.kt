package pics.lab.ui

import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class CalendarContractTest {
    @Test fun emptySelectionAndBoundsDoNotInventADate() {
        val lower = LocalDate(2025, 5, 10)
        val upper = LocalDate(2025, 5, 20)
        assertEquals(emptyList(), calendarSelection(emptyList(), LabDateSelectionMode.Single, lower, upper, emptySet()))
        assertEquals(emptyList(), calendarSelection(listOf(LocalDate(2025, 5, 9)), LabDateSelectionMode.Single, lower, upper, emptySet()))
        assertEquals(listOf(lower), calendarSelection(listOf(lower), LabDateSelectionMode.Single, lower, upper, emptySet()))
        assertFalse(calendarAvailable(lower, upper, lower, emptySet()))
        assertFalse(calendarBoundsValid(LocalDate(10000, 1, 1), null))
        assertFalse(calendarBoundsValid(null, LocalDate(0, 12, 31)))
        assertEquals(emptyList(), calendarSelection(listOf(lower), LabDateSelectionMode.Single, LocalDate(10000, 1, 1), null, emptySet()))
    }
    @Test fun rangeCannotCrossAnUnavailableDay() {
        val start = LocalDate(2025, 5, 10)
        val end = LocalDate(2025, 5, 20)
        assertEquals(listOf(start, end), calendarSelection(listOf(end, start), LabDateSelectionMode.Range, null, null, emptySet()))
        assertEquals(emptyList(), calendarSelection(listOf(start, end), LabDateSelectionMode.Range, null, null, setOf(LocalDate(2025, 5, 15))))
    }
    @Test fun sixWeeksFollowTheRequestedWeekStartAcrossMonthBoundaries() {
        val sunday = calendarWeeks(LocalDate(2025, 5, 15), DayOfWeek.SUNDAY).flatten()
        val monday = calendarWeeks(LocalDate(2025, 5, 15), DayOfWeek.MONDAY).flatten()
        assertEquals(42, sunday.size)
        assertEquals(LocalDate(2025, 4, 27), sunday.first())
        assertEquals(LocalDate(2025, 6, 7), sunday.last())
        assertEquals(LocalDate(2025, 4, 28), monday.first())
        assertEquals(LocalDate(2025, 6, 8), monday.last())
        assertTrue(calendarWeeks(LocalDate(2024, 2, 1), DayOfWeek.MONDAY).flatten().contains(LocalDate(2024, 2, 29)))
    }
}
