package pics.lab.ui

import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import kotlin.test.*

class ChartContractTest {
    private val values = listOf(LabChartPoint("a", "Первый", 10.0), LabChartPoint("gap", "Пропуск", null), LabChartPoint("b", "Последний", 20.0))
    @Test fun missingValuesRemainMissingAndNeverBecomeZero() {
        val scene = chartScene(LabLineChart(listOf(LabChartSeries("s", "Ряд", values))), ::chartNumber)
        assertEquals(3, scene.rows.size)
        assertEquals(listOf("—"), scene.rows[1].values)
        assertEquals(2, scene.values.size)
        assertEquals(listOf("10", "20"), scene.values.flatMap { it.values })
    }
    @Test fun rangeAndOhlcRejectImpossibleMeasurements() {
        assertFailsWith<IllegalArgumentException> { LabChartRange("x", "x", 3.0, 2.0) }
        assertFailsWith<IllegalArgumentException> { LabChartCandle("x", "x", 3.0, 2.0, 1.0, 1.5) }
        assertFailsWith<IllegalArgumentException> { LabChartRing("x", "x", 101.0, 100.0) }
        assertFailsWith<IllegalArgumentException> { LabChartPoint("x", "x", Double.NaN) }
        assertFailsWith<IllegalArgumentException> { LabChartDomain(-Double.MAX_VALUE, Double.MAX_VALUE) }
    }
    @Test fun duplicateKeysAndConflictingCategoryLabelsAreRejected() {
        assertFailsWith<IllegalArgumentException> { chartScene(LabLineChart(listOf(LabChartSeries("s", "S", values + values.first()))), ::chartNumber) }
        assertFailsWith<IllegalArgumentException> { chartScene(LabLineChart(listOf(LabChartSeries("s", "S", values), LabChartSeries("t", "T", listOf(LabChartPoint("a", "Different", 1.0))))), ::chartNumber) }
    }
    @Test fun aSingleDonutAndFullRingHaveRealArea() {
        val donut = chartScene(LabDonutChart(listOf(LabChartSegment("one", "One", 100.0))), ::chartNumber)
        assertEquals("100", donut.center)
        assertEquals(375f, (donut.marks.first() as ChartMark.Area).path.getBounds().width)
        val ring = chartScene(LabRingChart(listOf(LabChartRing("one", "One", 100.0, 100.0))), ::chartNumber)
        assertNull(ring.center)
        assertTrue((ring.marks.first() as ChartMark.Area).path.getBounds() != Rect.Zero)
    }
    @Test fun categoryTicksDoNotCrowdTheFinalLabel() {
        val candles = (0..13).map { LabChartCandle("$it", "${it + 12} сен", 2.0, 4.0, 1.0, 3.0) }
        val scene = chartScene(LabCandlestickChart(candles), ::chartNumber)
        val ticks = scene.texts.filter { it.position.y > scene.plotHeight }
        assertEquals("12 сен", ticks.first().text)
        assertEquals("25 сен", ticks.last().text)
        assertTrue(ticks.zipWithNext().all { (a, b) -> b.position.x - a.position.x >= 60 })
    }
    @Test fun automaticDomainsRemainFiniteAtBothNumericLimits() {
        for (value in listOf(Double.MAX_VALUE, -Double.MAX_VALUE)) {
            val scene = chartScene(LabLineChart(listOf(LabChartSeries("s", "S", listOf(LabChartPoint("p", "P", value))))), ::chartNumber)
            assertEquals(1, scene.values.size)
            assertTrue(scene.values.all { it.position.x.isFinite() && it.position.y.isFinite() })
            assertTrue(scene.texts.all { it.position.x.isFinite() && it.position.y.isFinite() })
        }
    }
    @Test fun additionalLineSeriesKeepTheAuthoredDashAndOpacity() {
        val scene = chartScene(LabLineChart(listOf(
            LabChartSeries("first", "Первый", values),
            LabChartSeries("second", "Второй", values),
        )), ::chartNumber)
        val lines = scene.marks.filterIsInstance<ChartMark.Area>().filter { !it.fill }
        assertEquals(listOf(false to 1f, true to .5f), lines.map { it.dashed to it.opacity })
    }
    @Test fun popupFlipsAndRespectsLogicalSides() {
        val bottom = LabOverlayPosition(LabOverlayPlacement.Bottom, 8)
        assertEquals(IntOffset(50, 112), bottom.calculatePosition(IntRect(80, 180, 120, 200), IntSize(250, 240), LayoutDirection.Ltr, IntSize(100, 60)))
        val start = LabOverlayPosition(LabOverlayPlacement.Start, 8)
        assertEquals(IntOffset(12, 100), start.calculatePosition(IntRect(100, 100, 150, 140), IntSize(300, 240), LayoutDirection.Ltr, IntSize(80, 40)))
        assertEquals(IntOffset(158, 100), start.calculatePosition(IntRect(100, 100, 150, 140), IntSize(300, 240), LayoutDirection.Rtl, IntSize(80, 40)))
    }
}
