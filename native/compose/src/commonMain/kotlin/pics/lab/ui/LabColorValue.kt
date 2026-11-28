package pics.lab.ui

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.colorspace.ColorSpaces
import androidx.compose.ui.graphics.colorspace.connect
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

public enum class LabColorModel { Hsb, Hsl, Lch, Rgb, Hex }
public enum class LabColorView { Grid, Spectrum, Sliders }
public enum class LabColorSpace { Srgb, Hsb, Hsl, Lch, DisplayP3, Rec2020 }
public enum class LabColorGamut { Srgb, DisplayP3, Rec2020 }
private val gamutSpaces = mapOf(LabColorGamut.Srgb to ColorSpaces.Srgb, LabColorGamut.DisplayP3 to ColorSpaces.DisplayP3, LabColorGamut.Rec2020 to ColorSpaces.Bt2020)
private val toLab = gamutSpaces.mapValues { it.value.connect(ColorSpaces.CieLab) }
private val fromLab = gamutSpaces.mapValues { ColorSpaces.CieLab.connect(it.value) }

/** Unrounded color coordinates. LCH is D50; switching editors never converts the value.
 * RGB spaces use 0..1, HSB/HSL use degrees and percentages, LCH uses 0..100/0..150/degrees.
 */
@Immutable
public data class LabColorValue(
    public val space: LabColorSpace,
    public val first: Float,
    public val second: Float,
    public val third: Float,
    public val alpha: Float = 1f,
) {
    init {
        require(listOf(first, second, third, alpha).all { it.isFinite() }) { "Color coordinates must be finite" }
        require(alpha in 0f..1f) { "Alpha must be in 0..1" }
        when (space) {
            LabColorSpace.Hsb, LabColorSpace.Hsl -> require(first in 0f..360f && second in 0f..100f && third in 0f..100f)
            LabColorSpace.Lch -> require(first in 0f..100f && second >= 0f && third in 0f..360f)
            else -> require(first in 0f..1f && second in 0f..1f && third in 0f..1f)
        }
    }
    /** Display/export conversion is explicit; it does not mutate the stored coordinates. */
    public fun toColor(gamut: LabColorGamut = LabColorGamut.DisplayP3): Color {
        val rgb = rgb(gamut)
        return Color(rgb[0].coerceIn(0f, 1f), rgb[1].coerceIn(0f, 1f), rgb[2].coerceIn(0f, 1f), alpha, gamutSpaces.getValue(gamut))
    }
    public fun toHex(includeAlpha: Boolean = alpha < 1f): String {
        val channels = rgb(LabColorGamut.Srgb).map { (it.coerceIn(0f, 1f) * 255).roundToInt() } + if (includeAlpha) listOf((alpha * 255).roundToInt()) else emptyList()
        return "#" + channels.joinToString("") { it.toString(16).padStart(2, '0') }
    }
    public fun inGamut(gamut: LabColorGamut): Boolean {
        val lab = lab(); val back = toLab.getValue(gamut).transform(rgb(gamut))
        return lab.indices.sumOf { index -> (lab[index] - back[index]).toDouble().let { it * it } } < 0.01
    }
    internal fun lab(): FloatArray {
        if (space == LabColorSpace.Lch) {
            val radians = third.toDouble() * kotlin.math.PI / 180
            return floatArrayOf(first, (second * cos(radians)).toFloat(), (second * sin(radians)).toFloat())
        }
        val gamut = when (space) { LabColorSpace.DisplayP3 -> LabColorGamut.DisplayP3; LabColorSpace.Rec2020 -> LabColorGamut.Rec2020; else -> LabColorGamut.Srgb }
        return toLab.getValue(gamut).transform(sourceRgb())
    }
    internal fun rgb(gamut: LabColorGamut = LabColorGamut.Srgb): FloatArray {
        val sourceGamut = when (space) { LabColorSpace.DisplayP3 -> LabColorGamut.DisplayP3; LabColorSpace.Rec2020 -> LabColorGamut.Rec2020; else -> LabColorGamut.Srgb }
        if (space != LabColorSpace.Lch && sourceGamut == gamut) return sourceRgb()
        return fromLab.getValue(gamut).transform(lab())
    }
    private fun sourceRgb(): FloatArray {
        if (space != LabColorSpace.Hsb && space != LabColorSpace.Hsl) return floatArrayOf(first, second, third)
        val h = (first % 360f) / 60f; val s = second / 100f; val v = third / 100f
        val chroma = if (space == LabColorSpace.Hsb) v * s else (1 - abs(2 * v - 1)) * s
        val x = chroma * (1 - abs(h % 2 - 1)); val m = if (space == LabColorSpace.Hsb) v - chroma else v - chroma / 2
        val rgb = when (h.toInt()) { 0 -> floatArrayOf(chroma, x, 0f); 1 -> floatArrayOf(x, chroma, 0f); 2 -> floatArrayOf(0f, chroma, x); 3 -> floatArrayOf(0f, x, chroma); 4 -> floatArrayOf(x, 0f, chroma); else -> floatArrayOf(chroma, 0f, x) }
        return FloatArray(3) { rgb[it] + m }
    }
    internal fun channels(model: LabColorModel): FloatArray {
        if ((model == LabColorModel.Hsb && space == LabColorSpace.Hsb) || (model == LabColorModel.Hsl && space == LabColorSpace.Hsl)) return floatArrayOf(first, second, third)
        if (model == LabColorModel.Lch) {
            if (space == LabColorSpace.Lch) return floatArrayOf(first, second, third)
            val lab = lab(); val chroma = sqrt(lab[1] * lab[1] + lab[2] * lab[2]);
            val hue = ((atan2(lab[2], lab[1]) * 180f / kotlin.math.PI.toFloat()) + 360f) % 360f
            return floatArrayOf(lab[0], chroma, hue)
        }
        val rgb = rgb(); val r = rgb[0]; val g = rgb[1]; val b = rgb[2]
        if (model == LabColorModel.Rgb || model == LabColorModel.Hex) return FloatArray(3) { rgb[it] * 255 }
        val hi = max(r, max(g, b)); val lo = min(r, min(g, b)); val delta = hi - lo
        val hue = if (space == LabColorSpace.Hsb || space == LabColorSpace.Hsl) first else if (delta < .00001f) 0f else {
            val h = when (hi) { r -> ((g - b) / delta) % 6; g -> (b - r) / delta + 2; else -> (r - g) / delta + 4 }
            (h * 60 + 360) % 360
        }
        val lightness = (hi + lo) / 2
        return if (model == LabColorModel.Hsb) floatArrayOf(hue, if (hi == 0f) 0f else delta / hi * 100, hi * 100)
        else floatArrayOf(hue, if (delta < .00001f) 0f else delta / (1 - abs(2 * lightness - 1)) * 100, lightness * 100)
    }
    internal fun withChannel(model: LabColorModel, index: Int, value: Float): LabColorValue {
        val channels = channels(model); channels[index] = value
        return fromChannels(model, channels[0], channels[1], channels[2], alpha)
    }
    public companion object {
        public val Default: LabColorValue = fromHex("#1f6ded")!!
        public fun fromColor(color: Color): LabColorValue {
            val gamut = when (color.colorSpace) { ColorSpaces.Srgb -> LabColorSpace.Srgb; ColorSpaces.DisplayP3 -> LabColorSpace.DisplayP3; ColorSpaces.Bt2020 -> LabColorSpace.Rec2020; else -> null }
            if (gamut != null) return LabColorValue(gamut, color.red, color.green, color.blue, color.alpha)
            val lab = color.convert(ColorSpaces.CieLab)
            val c = sqrt(lab.green * lab.green + lab.blue * lab.blue)
            val h = ((atan2(lab.blue, lab.green) * 180f / kotlin.math.PI.toFloat()) + 360) % 360
            return LabColorValue(LabColorSpace.Lch, lab.red.coerceIn(0f, 100f), c.coerceAtLeast(0f), h, color.alpha)
        }
        public fun fromHex(text: String): LabColorValue? {
            val raw = text.trim().removePrefix("#")
            val expanded = if (raw.length == 3 || raw.length == 4) raw.flatMap { listOf(it, it) }.joinToString("") else raw
            if ((expanded.length != 6 && expanded.length != 8) || expanded.any { it.digitToIntOrNull(16) == null }) return null
            val values = expanded.chunked(2).map { it.toInt(16) / 255f }
            return LabColorValue(LabColorSpace.Srgb, values[0], values[1], values[2], values.getOrElse(3) { 1f })
        }
        internal fun fromChannels(model: LabColorModel, a: Float, b: Float, c: Float, alpha: Float): LabColorValue = when (model) {
            LabColorModel.Lch -> LabColorValue(LabColorSpace.Lch, a.coerceIn(0f, 100f), b.coerceAtLeast(0f), c.coerceIn(0f, 360f), alpha)
            LabColorModel.Hsb, LabColorModel.Hsl -> LabColorValue(if (model == LabColorModel.Hsb) LabColorSpace.Hsb else LabColorSpace.Hsl, a.coerceIn(0f, 360f), b.coerceIn(0f, 100f), c.coerceIn(0f, 100f), alpha)
            else -> LabColorValue(LabColorSpace.Srgb, (a / 255).coerceIn(0f, 1f), (b / 255).coerceIn(0f, 1f), (c / 255).coerceIn(0f, 1f), alpha)
        }
    }
}
