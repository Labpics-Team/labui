package pics.lab.ui

import androidx.compose.runtime.Immutable

@Immutable
public data class LabChartDomain(public val minimum: Double, public val maximum: Double) {
    init { require(minimum.isFinite() && maximum.isFinite() && minimum < maximum && (maximum - minimum).isFinite()) { "Chart domain requires finite minimum < maximum" } }
}
@Immutable
public data class LabChartPoint(public val key: String, public val label: String, public val value: Double?) {
    init { require(key.isNotEmpty() && (value == null || value.isFinite())) }
}
@Immutable
public data class LabChartRange(public val key: String, public val label: String, public val low: Double, public val high: Double, public val muted: Boolean = false) {
    init { require(key.isNotEmpty() && low.isFinite() && high.isFinite() && low <= high) }
}
@Immutable
public data class LabChartXY(public val key: String, public val label: String, public val x: Double, public val y: Double) {
    init { require(key.isNotEmpty() && x.isFinite() && y.isFinite()) }
}
@Immutable
public data class LabChartCandle(public val key: String, public val label: String, public val open: Double, public val high: Double, public val low: Double, public val close: Double) {
    init { require(key.isNotEmpty() && listOf(open, high, low, close).all { it.isFinite() } && low <= minOf(open, close) && high >= maxOf(open, close)) }
}
@Immutable
public data class LabChartSegment(public val key: String, public val label: String, public val value: Double, public val color: LabChartsColor? = null, public val emphasized: Boolean = false) {
    init { require(key.isNotEmpty() && value.isFinite() && value >= 0.0) }
}
@Immutable
public data class LabChartRing(public val key: String, public val label: String, public val value: Double, public val maximum: Double, public val color: LabChartsColor? = null) {
    init { require(key.isNotEmpty() && value.isFinite() && maximum.isFinite() && maximum > 0.0 && value in 0.0..maximum) }
}
@Immutable
public data class LabChartAxis(public val key: String, public val label: String, public val maximum: Double) {
    init { require(key.isNotEmpty() && maximum.isFinite() && maximum > 0.0) }
}
@Immutable
public data class LabChartSeries<T>(public val key: String, public val label: String, public val points: List<T>, public val color: LabChartsColor? = null)
@Immutable
public data class LabChartRadarSeries(public val key: String, public val label: String, public val values: List<Double>, public val color: LabChartsColor? = null)

/** Each visual form accepts only the data it can represent faithfully. */
public sealed interface LabChartData
@Immutable
public data class LabLineChart(public val series: List<LabChartSeries<LabChartPoint>>, public val domain: LabChartDomain? = null, public val dots: Boolean = true, public val area: Boolean = true) : LabChartData
@Immutable
public data class LabBarChart(public val series: List<LabChartSeries<LabChartPoint>>, public val domain: LabChartDomain? = null) : LabChartData
@Immutable
public data class LabColumnChart(public val series: List<LabChartSeries<LabChartRange>>, public val domain: LabChartDomain? = null) : LabChartData
@Immutable
public data class LabScatterChart(public val series: List<LabChartSeries<LabChartXY>>, public val xDomain: LabChartDomain? = null, public val yDomain: LabChartDomain? = null) : LabChartData
@Immutable
public data class LabCandlestickChart(public val points: List<LabChartCandle>, public val domain: LabChartDomain? = null) : LabChartData
@Immutable
public data class LabPieChart(public val segments: List<LabChartSegment>, public val half: Boolean = false) : LabChartData
@Immutable
public data class LabDonutChart(public val segments: List<LabChartSegment>, public val half: Boolean = false) : LabChartData
@Immutable
public data class LabRingChart(public val segments: List<LabChartRing>) : LabChartData
@Immutable
public data class LabRadarChart(public val axes: List<LabChartAxis>, public val series: List<LabChartRadarSeries>) : LabChartData

internal fun chartKeys(keys: List<String>) {
    require(keys.all { it.isNotEmpty() } && keys.toSet().size == keys.size) { "Chart keys must be non-empty and unique within their series" }
}
internal fun chartNumber(value: Double): String = if (value % 1.0 == 0.0 && kotlin.math.abs(value) < 9e15) value.toLong().toString() else value.toString()
