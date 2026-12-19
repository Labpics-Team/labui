package pics.lab.ui

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

internal sealed interface ChartMark {
    val color: String
    val point: Int?
    data class Line(val from: Offset, val to: Offset, override val color: String, val width: Float = 1f, val opacity: Float = 1f, override val point: Int? = null) : ChartMark
    data class Area(val path: Path, override val color: String, val fill: Boolean = false, val width: Float = 2f, val opacity: Float = 1f, val border: Boolean = false, val gradient: Boolean = false, val dashed: Boolean = false, override val point: Int? = null) : ChartMark
    data class Dot(val center: Offset, override val color: String, val radius: Float = 4f, val fill: Boolean = false, val visible: Boolean = true, override val point: Int? = null) : ChartMark
    data class Bar(val bounds: Rect, override val color: String, val radius: Float, val opacity: Float = 1f, override val point: Int? = null) : ChartMark
}
internal data class ChartText(val text: String, val position: Offset, val anchor: Int = 0)
internal data class ChartValue(val key: String, val series: String, val label: String, val values: List<String>, val position: Offset, val color: String) {
    val description: String get() = (listOf(series, label) + values).filter { it.isNotEmpty() }.joinToString(" · ")
}
internal data class ChartLegend(val key: String, val label: String, val color: String)
internal class NativeChartScene(val radial: Boolean, val height: Float, val plotHeight: Float) {
    val marks = mutableListOf<ChartMark>()
    val texts = mutableListOf<ChartText>()
    val values = mutableListOf<ChartValue>()
    val rows = mutableListOf<ChartValue>()
    val legend = mutableListOf<ChartLegend>()
    var columns = listOf("Значение")
    var center: String? = null
    var empty = true
}
private fun chartColor(color: LabChartsColor?, index: Int): String = (color ?: LabChartsColor.entries[index % LabChartsColor.entries.size]).role
private fun polar(radius: Float, angle: Double): Offset = Offset((LabComponents.ChartsRadialSize / 2 + radius * cos(angle)).toFloat(), (LabComponents.ChartsRadialSize / 2 + radius * sin(angle)).toFloat())
private fun arc(outer: Float, inner: Float, start: Double, end: Double): Path {
    val center = LabComponents.ChartsRadialSize / 2
    val out = Rect(center - outer, center - outer, center + outer, center + outer)
    val inside = Rect(center - inner, center - inner, center + inner, center + inner)
    return Path().apply {
        if (end <= start) return@apply
        if (end - start >= PI * 2 - 1e-7) {
            fillType = PathFillType.EvenOdd
            addOval(out)
            if (inner > 0) addOval(inside)
        } else {
            val degrees = (start * 180 / PI).toFloat()
            val sweep = ((end - start) * 180 / PI).toFloat()
            arcTo(out, degrees, sweep, true)
            if (inner > 0) arcTo(inside, degrees + sweep, -sweep, false)
            else lineTo(center, center)
            close()
        }
    }
}
private fun chartDomain(values: List<Double>, zero: Boolean = false): LabChartDomain {
    if (values.isEmpty()) return LabChartDomain(0.0, 1.0)
    var minimum = if (zero) 0.0 else Double.POSITIVE_INFINITY
    var maximum = if (zero) 0.0 else Double.NEGATIVE_INFINITY
    for (value in values) { minimum = minOf(minimum, value); maximum = maxOf(maximum, value) }
    if (minimum == maximum) {
        val margin = (abs(minimum) * .1).takeIf { it > 0 } ?: 1.0
        if (!zero) minimum = (minimum - margin).takeIf { it.isFinite() } ?: minimum
        maximum = (maximum + margin).takeIf { it.isFinite() } ?: maximum
    }
    return LabChartDomain(minimum, maximum)
}
private fun scale(value: Double, domain: LabChartDomain, start: Float, end: Float): Float = (start + (value - domain.minimum) / (domain.maximum - domain.minimum) * (end - start)).toFloat()

internal fun chartScene(data: LabChartData, format: (Double) -> String): NativeChartScene {
    val radial = data is LabPieChart || data is LabDonutChart || data is LabRingChart || data is LabRadarChart
    val half = data is LabPieChart && data.half || data is LabDonutChart && data.half
    val plotHeight = when {
        half -> LabComponents.ChartsRadialSize / 2
        radial -> LabComponents.ChartsRadialSize
        data is LabBarChart -> LabComponents.ChartsBarPlotHeight
        data is LabColumnChart || data is LabCandlestickChart -> LabComponents.ChartsColumnPlotHeight
        else -> LabComponents.ChartsLinePlotHeight
    }
    val result = NativeChartScene(radial, plotHeight + if (radial) 0f else LabComponents.ChartsAxisHeight, plotHeight)
    fun value(key: String, series: String, label: String, values: List<Double>, position: Offset, role: String): Int {
        val index = result.values.size
        val value = ChartValue(key, series, label, values.map(format), position, role)
        result.values += value
        result.rows += value
        return index
    }
    val segments = when (data) { is LabPieChart -> data.segments; is LabDonutChart -> data.segments; else -> null }
    if (segments != null) {
        chartKeys(segments.map { it.key })
        val total = segments.sumOf { it.value }; require(total.isFinite())
        if (data is LabDonutChart) result.center = format(total)
        var start = if (half) PI else -PI / 2
        for ((index, item) in segments.withIndex()) {
            val role = chartColor(item.color, index)
            val outer = LabComponents.ChartsRadialSize / 2
            val inner = if (data is LabPieChart) 0f else outer * if (item.emphasized) LabComponents.ChartsDonutEmphasizedInner else LabComponents.ChartsDonutInner
            val end = start + if (total > 0) item.value / total * if (half) PI else PI * 2 else 0.0
            val position = polar((outer + inner) / 2, (start + end) / 2)
            val point = value(item.key, "", item.label, listOf(item.value), position, role)
            result.legend += ChartLegend(item.key, item.label, role)
            if (end > start) result.marks += ChartMark.Area(arc(outer, inner, start, end), role, fill = true, border = true, point = point)
            start = end
        }
        result.empty = total == 0.0
        return result
    }
    if (data is LabRingChart) {
        chartKeys(data.segments.map { it.key }); result.columns = listOf("Значение", "Максимум")
        val thickness = minOf(LabComponents.ChartsRingWidth, LabComponents.ChartsRadialSize / 2 / (data.segments.size + 1))
        data.segments.forEachIndexed { index, item ->
            val role = chartColor(item.color, index)
            val outer = LabComponents.ChartsRadialSize / 2 - index * thickness
            val start = -PI / 2; val end = start + PI * 2 * item.value / item.maximum
            val point = value(item.key, "", item.label, listOf(item.value, item.maximum), polar(outer - thickness / 2, (start + end) / 2), role)
            result.legend += ChartLegend(item.key, item.label, role)
            if (item.value > 0) result.marks += ChartMark.Area(arc(outer, outer - thickness, start, end), role, fill = true, border = true, point = point)
        }
        result.empty = data.segments.none { it.value > 0 }
        return result
    }
    if (data is LabRadarChart) {
        require(data.axes.size >= 3)
        chartKeys(data.axes.map { it.key }); chartKeys(data.series.map { it.key })
        val center = LabComponents.ChartsRadialSize / 2
        val radius = center - LabComponents.ChartsRadarPadding
        fun vertices(values: List<Double>) = values.mapIndexed { i, v -> polar((radius * v).toFloat(), -PI / 2 + i * PI * 2 / data.axes.size) }
        fun path(points: List<Offset>) = Path().apply { points.forEachIndexed { i, v -> if (i == 0) moveTo(v.x, v.y) else lineTo(v.x, v.y) }; close() }
        for (level in 1..5) result.marks += ChartMark.Area(path(vertices(data.axes.map { level / 5.0 })), LabComponents.ChartsRolesGrid, width = LabComponents.ChartsGridStroke)
        data.axes.forEachIndexed { i, axis ->
            val angle = -PI / 2 + i * PI * 2 / data.axes.size
            result.marks += ChartMark.Line(Offset(center, center), polar(radius, angle), LabComponents.ChartsRolesGrid)
            val position = polar(radius + 16, angle)
            result.texts += ChartText(axis.label, Offset(position.x.coerceIn(64f, LabComponents.ChartsWidth - 64), position.y))
        }
        data.series.forEachIndexed { index, series ->
            require(series.values.size == data.axes.size)
            series.values.forEachIndexed { i, v -> require(v.isFinite() && v in 0.0..data.axes[i].maximum) }
            val role = chartColor(series.color, index)
            val positions = vertices(series.values.mapIndexed { i, v -> v / data.axes[i].maximum })
            result.legend += ChartLegend(series.key, series.label, role)
            result.marks += ChartMark.Area(path(positions), role, fill = true, gradient = true)
            result.marks += ChartMark.Area(path(positions), role, width = LabComponents.ChartsLineWidth, dashed = index > 0, opacity = if (index > 0) .5f else 1f)
            positions.forEachIndexed { i, position ->
                val point = value("${series.key.length}:${series.key}${data.axes[i].key}", series.label, data.axes[i].label, listOf(series.values[i]), position, role)
                result.marks += ChartMark.Dot(position, role, point = point)
            }
        }
        result.empty = data.series.isEmpty()
        return result
    }
    val groups = when (data) {
        is LabLineChart -> data.series.map { s -> ChartGroup(s.key, s.label, s.color, s.points.map { ChartSample(it.key, it.label, listOf(it.value)) }) }
        is LabBarChart -> data.series.map { s -> ChartGroup(s.key, s.label, s.color, s.points.map { ChartSample(it.key, it.label, listOf(it.value)) }) }
        is LabColumnChart -> data.series.map { s -> ChartGroup(s.key, s.label, s.color, s.points.map { ChartSample(it.key, it.label, listOf(it.low, it.high), it.muted) }) }
        is LabScatterChart -> data.series.map { s -> ChartGroup(s.key, s.label, s.color, s.points.map { ChartSample(it.key, it.label, listOf(it.x, it.y)) }) }
        is LabCandlestickChart -> listOf(ChartGroup("candles", "", null, data.points.map { ChartSample(it.key, it.label, listOf(it.open, it.high, it.low, it.close)) }))
        else -> error("Unsupported chart data")
    }
    chartKeys(groups.map { it.key })
    val category = linkedMapOf<String, String>()
    for (group in groups) {
        chartKeys(group.points.map { it.key })
        if (data !is LabScatterChart) for (point in group.points) {
            require(category[point.key] == null || category[point.key] == point.label) { "A category key must keep the same label across series" }
            category[point.key] = point.label
        }
    }
    val categoryIndex = category.keys.withIndex().associate { it.value to it.index }
    val hasY = data is LabBarChart || data is LabColumnChart || data is LabCandlestickChart
    val left = LabComponents.ChartsPadding
    val right = LabComponents.ChartsWidth - left - if (hasY) LabComponents.ChartsAxisHeight else 0f
    val top = left; val bottom = plotHeight - left
    val numbers = groups.flatMap { g -> g.points.flatMap { if (data is LabScatterChart) listOfNotNull(it.values[1]) else it.values.filterNotNull() } }
    val supplied = when (data) {
        is LabLineChart -> data.domain; is LabBarChart -> data.domain; is LabColumnChart -> data.domain
        is LabCandlestickChart -> data.domain; is LabScatterChart -> data.yDomain; else -> null
    }
    val yDomain = supplied ?: chartDomain(numbers, data is LabBarChart)
    val xDomain = if (data is LabScatterChart) data.xDomain ?: chartDomain(groups.flatMap { it.points.map { it.values[0]!! } }) else LabChartDomain(0.0, maxOf(1, category.size - 1).toDouble())
    fun y(v: Double) = scale(v, yDomain, bottom, top)
    fun x(i: Int) = if (category.size <= 1) (left + right) / 2 else scale(i.toDouble(), xDomain, left, right)
    val baseline = y(0.0.coerceIn(yDomain.minimum, yDomain.maximum))
    if (data is LabLineChart || data is LabScatterChart) {
        var gx = 0f
        while (gx <= right + left) { result.marks += ChartMark.Line(Offset(gx, 0f), Offset(gx, plotHeight), LabComponents.ChartsRolesGrid, LabComponents.ChartsGridStroke); gx += LabComponents.ChartsGridSize }
        var gy = 0f
        while (gy <= plotHeight) { result.marks += ChartMark.Line(Offset(0f, gy), Offset(right + left, gy), LabComponents.ChartsRolesGrid, LabComponents.ChartsGridStroke); gy += LabComponents.ChartsGridSize }
    }
    if (hasY) {
        result.marks += ChartMark.Line(Offset(right + left / 2, 0f), Offset(right + left / 2, plotHeight), LabComponents.ChartsRolesGrid)
        for (i in 0..4) { val v = yDomain.minimum + (yDomain.maximum - yDomain.minimum) * i / 4; result.texts += ChartText(format(v), Offset(LabComponents.ChartsWidth - 4, y(v)), 1) }
    }
    if (data is LabScatterChart) for (i in 0..4) result.texts += ChartText(format(xDomain.minimum + (xDomain.maximum - xDomain.minimum) * i / 4), Offset(left + (right - left) * i / 4, plotHeight + LabComponents.ChartsAxisHeight / 2))
    else {
        val longest = category.values.maxOfOrNull { minOf(13, it.length) } ?: 1
        val labelWidth = longest * LabComponents.ChartsAxisFontSize * .65f + 12
        val count = minOf(category.size, 6, maxOf(2, ((right - left) / (labelWidth * 1.5f)).toInt() + 1))
        val ticks = (0 until count).map { kotlin.math.round(it.toDouble() * (category.size - 1) / maxOf(1, count - 1)).toInt() }.toSet()
        category.values.forEachIndexed { i, label -> if (i in ticks) result.texts += ChartText(label, Offset(x(i), plotHeight + LabComponents.ChartsAxisHeight / 2), if (i == 0) -1 else if (i == category.size - 1) 1 else 0) }
    }
    result.columns = when (data) {
        is LabColumnChart -> listOf("Минимум", "Максимум")
        is LabScatterChart -> listOf("X", "Y")
        is LabCandlestickChart -> listOf("Открытие", "Максимум", "Минимум", "Закрытие")
        else -> listOf("Значение")
    }
    groups.forEachIndexed { si, group ->
        val role = chartColor(group.color, si)
        if (data !is LabCandlestickChart) result.legend += ChartLegend(group.key, group.label, role)
        val initialMark = result.marks.size
        val line = Path(); val area = Path()
        var start: Float? = null; var last = 0f; var hasLine = false
        fun finishSegment() { start?.let { area.lineTo(last, baseline); area.lineTo(it, baseline); area.close() }; start = null }
        val values = group.points.associateBy { it.key }
        val ordered = if (data is LabLineChart) category.map { (key, label) -> values[key] ?: ChartSample(key, label, listOf(null)) } else group.points
        for (sample in ordered) {
            val key = "${group.key.length}:${group.key}${sample.key}"
            val first = sample.values[0]
            if (first == null) { finishSegment(); result.rows += ChartValue(key, group.label, sample.label, listOf("—"), Offset.Zero, role); continue }
            var px = if (data is LabScatterChart) scale(first, xDomain, left, right) else x(categoryIndex.getValue(sample.key))
            if (data is LabBarChart || data is LabColumnChart) px += (si - (groups.size - 1) / 2f) * minOf(LabComponents.ChartsBarWidth + 2, (right - left) / maxOf(1, category.size) / groups.size)
            when (data) {
                is LabLineChart -> {
                    val py = y(first); val point = value(key, group.label, sample.label, listOf(first), Offset(px, py), role)
                    if (start == null) { line.moveTo(px, py); area.moveTo(px, py); start = px } else { line.lineTo(px, py); area.lineTo(px, py) }
                    last = px; hasLine = true
                    result.marks += ChartMark.Dot(Offset(px, py), role, visible = data.dots, point = point)
                }
                is LabBarChart -> {
                    val py = y(first); val point = value(key, group.label, sample.label, listOf(first), Offset(px, py), role)
                    val width = minOf(LabComponents.ChartsBarWidth, (right - left) / maxOf(1, category.size) / groups.size * .75f)
                    result.marks += ChartMark.Bar(Rect(px - width / 2, minOf(py, baseline), px + width / 2, maxOf(py, baseline)), role, width / 2, point = point)
                }
                is LabColumnChart -> {
                    val high = sample.values[1]!!; val py = y(first / 2 + high / 2)
                    val point = value(key, group.label, sample.label, listOf(first, high), Offset(px, py), role)
                    val width = LabComponents.ChartsColumnWidth
                    result.marks += ChartMark.Bar(Rect(px - width / 2, y(high), px + width / 2, maxOf(y(high) + 1, y(first))), role, width / 2, if (sample.muted) .12f else 1f, point)
                }
                is LabScatterChart -> {
                    val py = y(sample.values[1]!!); val point = value(key, group.label, sample.label, listOf(first, sample.values[1]!!), Offset(px, py), role)
                    result.marks += ChartMark.Dot(Offset(px, py), role, fill = true, point = point)
                }
                is LabCandlestickChart -> {
                    val open = first; val high = sample.values[1]!!; val low = sample.values[2]!!; val close = sample.values[3]!!
                    val paint = if (close >= open) LabComponents.ChartsRolesPositive else LabComponents.ChartsRolesNegative
                    val point = value(key, "", sample.label, listOf(open, high, low, close), Offset(px, y(open / 2 + close / 2)), paint)
                    result.marks += ChartMark.Line(Offset(px, y(low)), Offset(px, y(high)), paint, opacity = .32f)
                    val width = LabComponents.ChartsCandleWidth
                    result.marks += ChartMark.Bar(Rect(px - width / 2, minOf(y(open), y(close)), px + width / 2, maxOf(y(open), y(close), minOf(y(open), y(close)) + 1)), paint, width / 2, point = point)
                }
                else -> Unit
            }
        }
        finishSegment()
        if (data is LabLineChart && hasLine) {
            val layers = mutableListOf<ChartMark>()
            if (data.area) layers += ChartMark.Area(area, role, fill = true, gradient = true)
            layers += ChartMark.Area(line, role, width = LabComponents.ChartsLineWidth, opacity = if (si > 0) .5f else 1f, dashed = si > 0)
            result.marks.addAll(initialMark, layers)
        }
    }
    result.empty = numbers.isEmpty()
    return result
}
private data class ChartSample(val key: String, val label: String, val values: List<Double?>, val muted: Boolean = false)
private data class ChartGroup(val key: String, val label: String, val color: LabChartsColor?, val points: List<ChartSample>)
