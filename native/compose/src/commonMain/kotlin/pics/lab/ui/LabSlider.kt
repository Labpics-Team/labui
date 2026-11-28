package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.AbsoluteAlignment
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.BlurredEdgeTreatment
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.PI
import kotlin.math.hypot

public enum class LabSliderOrientation { Horizontal, Vertical }
public enum class LabSliderVariant { Linear, Circular, Large }

/** Controlled, ordered values. Every thumb requests a snapped value; neighbors cannot cross. */
@Composable
public fun LabSlider(
    value: List<Float>, onValueChange: (List<Float>) -> Unit, label: String,
    modifier: Modifier = Modifier,
    min: Float = 0f, max: Float = 100f, step: Float = 1f,
    orientation: LabSliderOrientation = LabSliderOrientation.Horizontal,
    variant: LabSliderVariant = LabSliderVariant.Linear,
    enabled: Boolean = true, readOnly: Boolean = false,
    marks: List<Float> = emptyList(), showValue: Boolean = false,
    helper: String? = null, error: String? = null,
    valueDescription: (Float) -> String = { numberText(it.toDouble()) },
    thumbLabel: (Int) -> String = { index -> if (value.size == 1) label else "$label ${index + 1}" },
    onValueChangeEnd: ((List<Float>) -> Unit)? = null,
) {
    require(min.isFinite() && max.isFinite() && (max - min).isFinite() && min < max && step.isFinite() && step > 0) { "Slider needs ordered finite bounds and a positive step" }
    require(value.isNotEmpty() && value.all { it.isFinite() && it in min..max } && value.zipWithNext().all { it.first <= it.second }) {
        "Slider values must be finite, ordered and inside the range"
    }
    require(label.isNotBlank()) { "Slider needs an accessible label" }
    val colors = LocalLabTheme.current.colors
    val circular = variant == LabSliderVariant.Circular
    val large = variant == LabSliderVariant.Large
    val horizontal = orientation == LabSliderOrientation.Horizontal
    val rtl = horizontal && LocalLayoutDirection.current == LayoutDirection.Rtl
    val editable = enabled && !readOnly
    val current by rememberUpdatedState(value)
    val changed by rememberUpdatedState(onValueChange)
    val ended by rememberUpdatedState(onValueChangeEnd)
    val requesters = remember(value.size) { List(value.size) { FocusRequester() } }
    var focused by remember { mutableStateOf<Int?>(null) }
    var measured by remember { mutableStateOf(IntSize.Zero) }
    var pending by remember { mutableStateOf(value) }
    var keyChanging by remember { mutableStateOf(false) }
    val density = LocalDensity.current
    val thumbWidth = if (large) (if (horizontal) LabComponents.SliderLargeIndicatorWidth else LabComponents.SliderLargeIndicatorHeight) else LabComponents.SliderThumb
    val thumbHeight = if (large) (if (horizontal) LabComponents.SliderLargeIndicatorHeight else LabComponents.SliderLargeIndicatorWidth) else LabComponents.SliderThumb
    val diameter = with(density) { LabComponents.SliderThumb.dp.toPx() }
    val inset = with(density) { (if (large) LabComponents.SliderLargePaddingEnd + LabComponents.SliderLargeIndicatorWidth / 2 else LabComponents.SliderThumb / 2).dp.toPx() }
    val measurer = rememberTextMeasurer()
    val labelStyle = LabType.body().withTypography(fontSize = LabComponents.SliderLargeTextFontSize.sp,
        lineHeight = LabComponents.SliderLargeTextLineHeight.sp,
        fontWeight = FontWeight(LabComponents.SliderLargeTextFontWeight.toInt()), letterSpacing = LabComponents.SliderLargeTextLetterSpacing.sp)
    val labelLayout = remember(label, labelStyle, measured, horizontal, density) {
        measurer.measure(label, labelStyle, maxLines = 1, overflow = TextOverflow.Ellipsis,
            constraints = Constraints(maxWidth = ((if (horizontal) measured.width else measured.height) -
                with(density) { (LabComponents.SliderLargePaddingStart + LabComponents.SliderLargePaddingEnd).dp.roundToPx() }).coerceAtLeast(0)))
    }
    fun fraction(number: Float) = ((number - min) / (max - min)).coerceIn(0f, 1f)
    fun circlePoint(number: Float, width: Float, height: Float): Offset {
        val radius = (minOf(width, height) - with(density) { LabComponents.SliderCircularTrack.dp.toPx() }) / 2
        val angle = fraction(number) * 2 * PI.toFloat() - PI.toFloat() / 2
        return Offset(width / 2 + cos(angle) * radius, height / 2 + sin(angle) * radius)
    }
    fun request(index: Int, raw: Float): List<Float> {
        val next = sliderRequest(current, index, raw, min, max, step)
        pending = next
        if (next != current) changed(next)
        return next
    }
    fun coordinate(number: Float, length: Float): Float {
        val logical = (length * fraction(number)).coerceIn((inset * 2).coerceAtMost(length), length) - inset
        return if (rtl || !horizontal) length - logical else logical
    }
    fun positionValue(point: Offset, length: Float): Float {
        var coordinate = if (horizontal) point.x else point.y
        if (rtl || !horizontal) coordinate = length - coordinate
        val fraction = if (coordinate <= inset) 0f else if (coordinate >= length - inset) 1f
            else ((coordinate + inset) / length.coerceAtLeast(1f)).coerceIn(0f, 1f)
        return min + fraction * (max - min)
    }
    val paint = colors[when { !enabled -> LabComponents.SliderRolesDisabledThumb; error != null -> LabComponents.SliderRolesDanger; else -> LabComponents.SliderRolesActive }]
    val track = colors[if (!enabled) LabComponents.SliderRolesDisabled else if (large) LabComponents.SliderLargeRolesTrack else LabComponents.SliderRolesTrack]
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LabComponents.InputHelperGap.dp)) {
        if (!large || showValue) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            if (!large) LabText(label, Modifier.weight(1f).clearAndSetSemantics {}, style = LabType.caption())
            if (showValue) LabText(value.joinToString(" – ", transform = valueDescription), Modifier.clearAndSetSemantics {}, style = LabType.caption())
        }
        Box(Modifier.then(when {
            circular -> Modifier.padding(((LabComponents.SliderCircularThumb - LabComponents.SliderCircularTrack) / 2).dp)
                .size(LabComponents.SliderCircularDiameter.dp)
            large && horizontal -> Modifier.fillMaxWidth().height(LabComponents.SliderLargeHeight.dp)
            large -> Modifier.width(LabComponents.SliderLargeHeight.dp).height(240.dp)
            horizontal -> Modifier.fillMaxWidth().height(48.dp)
            else -> Modifier.width(48.dp).height(240.dp)
        }).then(if (large) Modifier.clip(RoundedCornerShape(LabComponents.SliderLargeRadius.dp)) else Modifier)
            .onSizeChanged { measured = it }
            .pointerInput(editable, orientation, variant, rtl, min, max, step, value.size) {
                if (editable) awaitEachGesture {
                    val down = awaitFirstDown()
                    val length = (if (horizontal) size.width else size.height).toFloat().coerceAtLeast(diameter)
                    val ray = if (circular) circularSliderFraction(down.position.x, down.position.y, size.width.toFloat(), size.height.toFloat()) else null
                    if (circular && ray == null) return@awaitEachGesture
                    val raw = if (circular) min + (ray ?: 0f) * (max - min) else positionValue(down.position, length)
                    val index = current.indices.minByOrNull {
                        val delta = abs(fraction(current[it]) - fraction(raw))
                        if (circular) minOf(delta, 1 - delta) else delta
                    } ?: 0
                    requesters[index].requestFocus()
                    down.consume()
                    var progress = fraction(raw)
                    var lastAngle = ray ?: 0f
                    if (circular) {
                        val point = circlePoint(current[index], size.width.toFloat(), size.height.toFloat())
                        if (hypot(down.position.x - point.x, down.position.y - point.y) <= diameter) progress = fraction(current[index])
                        else if (progress < .00001f && fraction(current[index]) > .5f) progress = 1f
                    }
                    request(index, min + progress * (max - min))
                    var pointer = down
                    while (pointer.pressed) {
                        val event = awaitPointerEvent()
                        val next = event.changes.firstOrNull { it.id == down.id } ?: break
                        if (next.position != pointer.position) {
                            if (circular) {
                                val angle = circularSliderFraction(next.position.x, next.position.y, size.width.toFloat(), size.height.toFloat())
                                if (angle != null) {
                                    progress = circularSliderProgress(progress, lastAngle, angle)
                                    lastAngle = angle
                                    request(index, min + progress * (max - min))
                                }
                            } else request(index, positionValue(next.position, length))
                        }
                        next.consume()
                        pointer = next
                    }
                    ended?.invoke(pending)
                }
            }) {
            Canvas(Modifier.matchParentSize().clearAndSetSemantics {}) {
                val length = if (horizontal) size.width else size.height
                val startFraction = if (value.size == 1) 0f else fraction(value.first())
                val endFraction = fraction(value.last())
                if (circular) {
                    val thickness = LabComponents.SliderCircularTrack.dp.toPx()
                    val extent = Size(size.width - thickness, size.height - thickness)
                    val origin = Offset(thickness / 2, thickness / 2)
                    drawArc(track, 0f, 360f, false, origin, extent, style = Stroke(thickness))
                    if (endFraction > startFraction) drawArc(paint, -90 + startFraction * 360, (endFraction - startFraction) * 360,
                        false, origin, extent, style = Stroke(thickness))
                    if (value.size == 1) {
                        val at = circlePoint(min, size.width, size.height)
                        drawCircle(paint, diameter / 2, at)
                        drawCircle(colors[LabComponents.SliderRolesThumb], diameter / 2 - LabComponents.SliderThumbStroke.dp.toPx(), at)
                    }
                } else if (large) {
                    drawRect(track)
                    fun paintLabel(active: Boolean) {
                        val color = colors[if (active) LabComponents.SliderLargeRolesActiveLabel else LabComponents.SliderLargeRolesLabel]
                        if (horizontal) drawText(labelLayout, color, Offset(if (rtl) size.width - LabComponents.SliderLargePaddingStart.dp.toPx() - labelLayout.size.width
                            else LabComponents.SliderLargePaddingStart.dp.toPx(), (size.height - labelLayout.size.height) / 2))
                        else rotate(-90f, Offset.Zero) { drawText(labelLayout, color,
                            Offset(-size.height + LabComponents.SliderLargePaddingStart.dp.toPx(), (size.width - labelLayout.size.height) / 2)) }
                    }
                    paintLabel(false)
                    val a = if (rtl || !horizontal) length * (1 - endFraction) else length * startFraction
                    val b = if (rtl || !horizontal) length * (1 - startFraction) else length * endFraction
                    clipRect(if (horizontal) a else 0f, if (horizontal) 0f else a, if (horizontal) b else size.width, if (horizontal) size.height else b) {
                        drawRect(paint)
                        val white = colors[LabComponents.SliderLargeRolesHighlight]
                        drawRect(Brush.verticalGradient(listOf(white.copy(alpha = LabComponents.SliderLargeHighlight), white.copy(alpha = 0f))))
                        paintLabel(true)
                    }
                } else {
                    val thickness = LabComponents.SliderTrack.dp.toPx()
                    val cross = if (horizontal) size.height / 2 else size.width / 2
                    val origin = if (horizontal) Offset(0f, cross - thickness / 2) else Offset(cross - thickness / 2, 0f)
                    val extent = if (horizontal) Size(length, thickness) else Size(thickness, length)
                    drawRoundRect(track, origin, extent, CornerRadius(LabComponents.SliderRadius.dp.toPx()))
                    val start = if (value.size == 1) if (rtl || !horizontal) length else 0f else coordinate(value.first(), length)
                    val end = coordinate(value.last(), length) + if (rtl || !horizontal) -diameter / 2 else diameter / 2
                    val a = minOf(start, end).coerceIn(0f, length)
                    val b = maxOf(start, end).coerceIn(0f, length)
                    drawRoundRect(paint, if (horizontal) Offset(a, cross - thickness / 2) else Offset(cross - thickness / 2, a),
                        if (horizontal) Size(b - a, thickness) else Size(thickness, b - a), CornerRadius(LabComponents.SliderRadius.dp.toPx()))
                }
                marks.filter { it.isFinite() && it in min..max }.forEach { mark ->
                    val at = coordinate(mark, length)
                    val center = if (circular) circlePoint(mark, size.width, size.height)
                        else if (horizontal) Offset(at, size.height / 2) else Offset(size.width / 2, at)
                    drawCircle(colors["label-tertiary"], 1.dp.toPx(), center)
                }
            }
            value.forEachIndexed { index, number ->
                val low = value.getOrNull(index - 1) ?: min
                val high = value.getOrNull(index + 1) ?: max
                val length = (if (horizontal) measured.width else measured.height).toFloat().coerceAtLeast(diameter)
                val at = coordinate(number, length)
                val center = if (circular) circlePoint(number, measured.width.toFloat(), measured.height.toFloat())
                    else if (horizontal) Offset(at, measured.height / 2f) else Offset(measured.width / 2f, at)
                Box(Modifier.align(AbsoluteAlignment.TopLeft).absoluteOffset {
                    IntOffset((center.x - with(density) { thumbWidth.dp.toPx() } / 2).roundToInt(),
                        (center.y - with(density) { thumbHeight.dp.toPx() } / 2).roundToInt())
                }.size(thumbWidth.dp, thumbHeight.dp).focusRequester(requesters[index])
                    .onFocusChanged { state ->
                        if (state.isFocused) focused = index else if (focused == index) { focused = null; if (keyChanging) { keyChanging = false; ended?.invoke(pending) } }
                    }.onPreviewKeyEvent { event ->
                        val adjustment = when (event.key) {
                            Key.DirectionUp -> step
                            Key.DirectionDown -> -step
                            Key.DirectionRight -> if (rtl) -step else step
                            Key.DirectionLeft -> if (rtl) step else -step
                            Key.PageUp -> step * 10
                            Key.PageDown -> -step * 10
                            Key.MoveHome -> low - current[index]
                            Key.MoveEnd -> high - current[index]
                            else -> null
                        }
                        if (!editable || adjustment == null) false
                        else if (event.type == KeyEventType.KeyDown) { request(index, current[index] + adjustment); keyChanging = true; true }
                        else if (event.type == KeyEventType.KeyUp) { if (keyChanging) { keyChanging = false; ended?.invoke(pending) }; true }
                        else false
                    }.focusable(enabled)
                    .semantics {
                        contentDescription = thumbLabel(index)
                        stateDescription = valueDescription(number)
                        progressBarRangeInfo = ProgressBarRangeInfo(number, low..high, (((high - low) / step).toInt() - 1).coerceAtLeast(0))
                        if (!enabled) disabled()
                        if (error != null) error(error)
                        if (editable) setProgress { requested -> request(index, requested); ended?.invoke(pending); true }
                    }) {
                    if (large && number > min) {
                        val white = colors[LabComponents.SliderLargeRolesHighlight]
                        Box(Modifier.align(Alignment.Center)
                            .requiredSize((if (horizontal) LabComponents.SliderLargeMaskWidth else LabComponents.SliderLargeHeight).dp,
                                (if (horizontal) LabComponents.SliderLargeHeight else LabComponents.SliderLargeMaskWidth).dp)
                            .blur(LabComponents.SliderLargeMaskBlur.dp, BlurredEdgeTreatment.Unbounded)
                            .background(paint)
                            .background(Brush.verticalGradient(listOf(white.copy(alpha = LabComponents.SliderLargeHighlight), white.copy(alpha = 0f)))))
                    }
                    Canvas(Modifier.matchParentSize()) {
                        if (large) {
                            drawRoundRect(if (number <= min) paint else colors[LabComponents.SliderLargeRolesActiveLabel], cornerRadius = CornerRadius(size.minDimension / 2))
                            if (focused == index) drawRoundRect(colors[LabComponents.SliderRolesFocus], Offset(-4.dp.toPx(), -4.dp.toPx()),
                                Size(size.width + 8.dp.toPx(), size.height + 8.dp.toPx()), CornerRadius(4.dp.toPx()), style = Stroke(LabTokens.FocusRingWidth.dp.toPx()))
                        } else {
                            drawCircle(paint)
                            drawCircle(colors[LabComponents.SliderRolesThumb], (size.minDimension / 2 - LabComponents.SliderThumbStroke.dp.toPx()).coerceAtLeast(0f))
                            if (focused == index) drawCircle(colors[LabComponents.SliderRolesFocus], size.minDimension / 2 + LabTokens.FocusRingOffset.dp.toPx(), style = Stroke(LabTokens.FocusRingWidth.dp.toPx()))
                        }
                    }
                }
            }
        }
        (error ?: helper)?.let { explanation ->
            LabText(explanation, Modifier.semantics { if (error != null) liveRegion = LiveRegionMode.Polite },
                style = LabType.caption().copy(color = colors[if (error != null) "label-danger" else "label-secondary"]))
        }
    }
}
