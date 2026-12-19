package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Foundation Canvas and authored colors, with the full data in an accessible
 * table. The same supplied values drive the picture, focus readout and table. */
@Composable
public fun LabCharts(
    data: LabChartData,
    label: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    centerLabel: String = "Всего",
    centerValue: String? = null,
    showLegend: Boolean = true,
    dataLabel: String = "Данные графика",
    emptyLabel: String = "Нет данных для отображения",
    previousLabel: String = "Предыдущее значение",
    nextLabel: String = "Следующее значение",
    formatValue: (Double) -> String = ::chartNumber,
) {
    require(label.isNotBlank()) { "Chart requires a non-empty accessible label" }
    val scene = remember(data, formatValue) { chartScene(data, formatValue) }
    val colors = LocalLabTheme.current.colors
    val textMeasurer = rememberTextMeasurer()
    val density = Density(1f, LocalDensity.current.fontScale)
    val axisStyle = LabType.body().withTypography(fontSize = LabComponents.ChartsAxisFontSize.sp,
        lineHeight = LabComponents.ChartsAxisLineHeight.sp, fontWeight = FontWeight(LabComponents.ChartsAxisFontWeight.toInt()),
        letterSpacing = LabComponents.ChartsAxisLetterSpacing.sp)
    var active by remember(scene) { mutableIntStateOf(-1) }
    var showData by remember { mutableStateOf(false) }
    fun move(delta: Int): Boolean { if (scene.values.isEmpty()) return false; active = (active + delta).coerceIn(0, scene.values.lastIndex); return true }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        description?.let { LabText(it, style = LabType.body().withTypography(color = colors["label-secondary"])) }
        Canvas(Modifier.fillMaxWidth().aspectRatio(LabComponents.ChartsWidth / scene.height)
            .background(colors[LabComponents.ChartsRolesSurface])
            .semantics {
                role = Role.Image; contentDescription = label
                stateDescription = scene.values.getOrNull(active)?.description ?: ""
                customActions = listOf(CustomAccessibilityAction(previousLabel) { move(-1) }, CustomAccessibilityAction(nextLabel) { move(1) })
            }
            .onKeyEvent { event ->
                if (event.type != KeyEventType.KeyDown) false
                else when (event.key) {
                    Key.DirectionRight, Key.DirectionDown -> move(1)
                    Key.DirectionLeft, Key.DirectionUp -> move(-1)
                    Key.MoveHome -> { active = if (scene.values.isEmpty()) -1 else 0; true }
                    Key.MoveEnd -> { active = scene.values.lastIndex; true }
                    Key.Escape -> { active = -1; true }
                    else -> false
                }
            }.focusable()
            .pointerInput(scene) {
                awaitPointerEventScope {
                    while (true) {
                        val event = awaitPointerEvent()
                        if (event.type == PointerEventType.Exit) active = -1
                        else if (event.type == PointerEventType.Move || event.type == PointerEventType.Press) {
                            val position = event.changes.firstOrNull()?.position ?: continue
                            val logical = position * (LabComponents.ChartsWidth / size.width)
                            var best = -1; var distance = 24f * 24f
                            for ((index, point) in scene.values.withIndex()) {
                                val squared = (point.position - logical).getDistanceSquared()
                                if (squared <= distance) { best = index; distance = squared }
                            }
                            active = best
                        }
                    }
                }
            }) {
            scale(size.width / LabComponents.ChartsWidth, pivot = Offset.Zero) {
                clipRect(0f, 0f, LabComponents.ChartsWidth, scene.plotHeight) {
                    for (mark in scene.marks) {
                        val selected = mark.point != null && mark.point == active
                        val color = colors[mark.color]
                        when (mark) {
                            is ChartMark.Line -> drawLine(color.copy(alpha = color.alpha * mark.opacity), mark.from, mark.to, mark.width)
                            is ChartMark.Area -> {
                                if (mark.gradient) drawPath(mark.path, androidx.compose.ui.graphics.Brush.verticalGradient(listOf(color.copy(alpha = .2f), color.copy(alpha = 0f)), endY = scene.plotHeight))
                                else drawPath(mark.path, color.copy(alpha = color.alpha * if (selected) 1f else mark.opacity), style = if (mark.fill) androidx.compose.ui.graphics.drawscope.Fill else Stroke(mark.width, pathEffect = if (mark.dashed) androidx.compose.ui.graphics.PathEffect.dashPathEffect(floatArrayOf(2f, 4f)) else null))
                                if (mark.border) drawPath(mark.path, colors[LabComponents.ChartsRolesSurface], style = Stroke(LabComponents.ChartsSegmentGap))
                            }
                            is ChartMark.Dot -> if (mark.visible || selected) {
                                val radius = if (selected) LabComponents.ChartsPointActiveRadius else mark.radius
                                drawCircle(if (mark.fill) color else colors[LabComponents.ChartsRolesSurface], radius, mark.center)
                                if (!mark.fill) drawCircle(color, radius, mark.center, style = Stroke(if (selected) LabComponents.ChartsActiveStroke else LabComponents.ChartsPointStroke))
                            }
                            is ChartMark.Bar -> drawRoundRect(color.copy(alpha = color.alpha * if (selected) 1f else mark.opacity), mark.bounds.topLeft, mark.bounds.size, CornerRadius(mark.radius))
                        }
                    }
                }
                for (text in scene.texts) {
                    val measured = textMeasurer.measure(AnnotatedString(text.text), style = axisStyle, density = density, maxLines = 1, overflow = TextOverflow.Ellipsis, constraints = Constraints(maxWidth = 112))
                    val x = text.position.x - when (text.anchor) { -1 -> 0f; 1 -> measured.size.width.toFloat(); else -> measured.size.width / 2f }
                    drawText(measured, colors[LabComponents.ChartsRolesAxis], Offset(x, text.position.y - measured.size.height / 2f))
                }
                val center = centerValue ?: scene.center
                if (center != null && (data is LabDonutChart || data is LabRingChart)) {
                    val centerY = if (data is LabDonutChart && data.half) scene.height - 24 else scene.height / 2
                    val caption = textMeasurer.measure(AnnotatedString(centerLabel), style = axisStyle.withTypography(fontSize = LabComponents.ChartsLegendFontSize.sp), density = density)
                    val number = textMeasurer.measure(AnnotatedString(center), style = axisStyle.withTypography(fontSize = LabComponents.ChartsCenterFontSize.sp, fontWeight = FontWeight(LabComponents.ChartsCenterFontWeight.toInt()), lineHeight = LabComponents.ChartsCenterLineHeight.sp), density = density)
                    drawText(caption, colors[LabComponents.ChartsRolesLegend], Offset((LabComponents.ChartsWidth - caption.size.width) / 2, centerY - 20))
                    drawText(number, colors[LabComponents.ChartsRolesLabel], Offset((LabComponents.ChartsWidth - number.size.width) / 2, centerY))
                }
            }
        }
        scene.values.getOrNull(active)?.let { LabText(it.description, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = LabType.body()) }
        if (scene.empty) LabText(emptyLabel, style = LabType.body().withTypography(color = colors["label-secondary"]))
        if (showLegend && scene.legend.isNotEmpty()) FlowRow(Modifier.padding(horizontal = LabComponents.ChartsLegendPaddingX.dp, vertical = LabComponents.ChartsLegendPaddingY.dp), horizontalArrangement = Arrangement.spacedBy(LabComponents.ChartsLegendItemGap.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for (item in scene.legend) Row(horizontalArrangement = Arrangement.spacedBy(LabComponents.ChartsLegendItemGap.dp)) {
                Canvas(Modifier.size(LabComponents.ChartsIndicatorSize.dp)) { drawCircle(colors[item.color], LabComponents.ChartsIndicatorDot.dp.toPx() / 2) }
                LabText(item.label, style = axisStyle.withTypography(color = colors[LabComponents.ChartsRolesLegend], fontSize = LabComponents.ChartsLegendFontSize.sp))
            }
        }
        LabButton(dataLabel, { showData = !showData }, kind = LabButtonKind.Ghost, intent = LabIntent.Neutral)
        if (showData) LabDataTable(
            columns = listOf(LabDataTableColumn("series", "Ряд"), LabDataTableColumn("item", "Показатель", rowHeader = true)) + scene.columns.mapIndexed { i, title -> LabDataTableColumn("v$i", title) },
            rows = scene.rows.map { row -> LabDataTableRow(row.key, mapOf("series" to LabDataTableCellValue(row.series), "item" to LabDataTableCellValue(row.label)) + row.values.mapIndexed { i, text -> "v$i" to LabDataTableCellValue(text) }.toMap()) },
            caption = label,
        )
    }
}
