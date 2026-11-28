package pics.lab.ui

import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.round
import kotlin.math.atan2
import kotlin.math.hypot
import kotlin.math.PI

internal val numberDraftPattern = Regex("[+-]?(?:[0-9]*(?:\\.[0-9]*)?)(?:[eE][+-]?[0-9]*)?")
internal fun finiteNumber(text: String): Double? = text.toDoubleOrNull()?.takeIf { it.isFinite() }
internal fun numberText(value: Double): String =
    if (abs(value) <= 9_007_199_254_740_991.0 && value == value.toLong().toDouble()) value.toLong().toString()
    else value.toString()

/** The decimal precision follows the step, avoiding 0.1 + 0.2 artifacts in the editor. */
internal fun steppedNumber(current: Double?, direction: Int, step: Double, min: Double?, max: Double?, multiplier: Int = 1): Double {
    fun decimalPlaces(number: Double): Int {
        val parts = number.toString().lowercase().split('e')
        return ((parts[0].substringAfter('.', "").length) - (parts.getOrNull(1)?.toIntOrNull() ?: 0)).coerceIn(0, 308)
    }
    val decimals = maxOf(decimalPlaces(step), decimalPlaces(current ?: 0.0), decimalPlaces(min ?: 0.0))
    val factor = 10.0.pow(decimals)
    val origin = current ?: (min ?: 0.0)
    var next = if (current == null) origin else origin + direction * step * multiplier
    if (!next.isFinite()) next = if (direction > 0) max ?: origin else min ?: origin
    if (abs(next * factor) <= 9_007_199_254_740_991.0) next = round(next * factor) / factor
    return next.coerceAtLeast(min ?: -Double.MAX_VALUE).coerceAtMost(max ?: Double.MAX_VALUE)
}

public enum class LabPinValueType { Numeric, Alphabetic, Alphanumeric }
internal fun pinText(text: CharSequence, count: Int, type: LabPinValueType): String = text.filter {
    when (type) {
        LabPinValueType.Numeric -> it in '0'..'9'
        LabPinValueType.Alphabetic -> it in 'a'..'z' || it in 'A'..'Z'
        LabPinValueType.Alphanumeric -> it in '0'..'9' || it in 'a'..'z' || it in 'A'..'Z'
    }
}.take(count).toString()

internal data class TagsProposal(val values: List<String>?, val reason: LabTagsRejection? = null)
public enum class LabTagsRejection { Duplicate, Maximum }
internal fun proposeTags(current: List<String>, draft: String, delimiter: String, max: Int?, duplicates: Boolean, editing: Int?): TagsProposal {
    val entries = draft.split(delimiter).map(String::trim).filter(String::isNotEmpty)
    if (entries.isEmpty()) return TagsProposal(current)
    val remaining = current.filterIndexed { index, _ -> index != editing }.toMutableList()
    if (!duplicates && (entries.distinct().size != entries.size || entries.any { it in remaining }))
        return TagsProposal(null, LabTagsRejection.Duplicate)
    if (max != null && remaining.size + entries.size > max) return TagsProposal(null, LabTagsRejection.Maximum)
    remaining.addAll((editing ?: remaining.size).coerceIn(0, remaining.size), entries)
    return TagsProposal(remaining)
}

/** Snap a thumb to the range's step grid, constrained by adjacent accepted thumbs. */
internal fun sliderRequest(values: List<Float>, index: Int, proposed: Float, min: Float, max: Float, step: Float): List<Float> {
    if (proposed.isNaN()) return values
    val low = values.getOrNull(index - 1) ?: min
    val high = values.getOrNull(index + 1) ?: max
    val bounded = proposed.coerceIn(low, high)
    val snapped = if (bounded == low || bounded == high) bounded else
        (min.toDouble() + floor((bounded.toDouble() - min) / step + .5) * step).toFloat().coerceIn(low, high)
    return values.mapIndexed { i, value -> if (i == index) snapped else value }
}

internal fun nextComboboxValue(items: List<LabSelectItem>, active: String?, delta: Int): String? {
    val enabled = items.filterNot { it.disabled }
    if (enabled.isEmpty()) return null
    val index = enabled.indexOfFirst { it.value == active }
    return enabled[if (index < 0) if (delta < 0) enabled.lastIndex else 0
        else (index + delta + enabled.size) % enabled.size].value
}

/** Twelve o'clock is the shared origin; a stationary center click has no angle. */
internal fun circularSliderFraction(x: Float, y: Float, width: Float, height: Float): Float? {
    val dx = x - width / 2
    val dy = y - height / 2
    if (hypot(dx, dy) < minOf(width, height) / 8) return null
    val turns = atan2(dy, dx) / (2 * PI.toFloat()) + .25f
    return (turns % 1 + 1) % 1
}

internal fun circularSliderProgress(current: Float, previousAngle: Float, angle: Float): Float {
    var delta = angle - previousAngle
    if (delta > .5f) delta -= 1
    if (delta < -.5f) delta += 1
    return (current + delta).coerceIn(0f, 1f)
}
