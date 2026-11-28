package pics.lab.ui

import androidx.compose.runtime.Immutable
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tan

/** Figma's circular arc with cubic transitions, matching the web material contour. */
@Immutable
internal data class LabSmoothCornerShape(val radius: Dp, val smoothing: Float) : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline {
        val limit = min(size.width, size.height).coerceAtLeast(0f) / 2f
        val r = with(density) { radius.toPx() }.coerceIn(0f, limit)
        if (r == 0f) return Outline.Rectangle(Rect(Offset.Zero, size))
        val smooth = min(smoothing.coerceIn(0f, 1f), (limit / r - 1f).coerceAtLeast(0f))
        val theta = smooth * PI.toFloat() / 4f
        val extent = (1f + smooth) * r
        val arc = sin((1f - smooth) * PI.toFloat() / 4f) * sqrt(2f) * r
        val c = tan(theta / 2f) * cos(theta) * r
        val d = c * tan(theta)
        val b = (extent - arc - c - d) / 3f
        val a = 2f * b
        val q = a + b + c
        val start = atan2(d - r, r - extent + q) * 180f / PI.toFloat()
        val sweep = (1f - smooth) * 90f
        val path = Path()
        repeat(4) { side ->
            fun point(x: Float, y: Float): Offset = when (side) {
                0 -> Offset(size.width + x, y)
                1 -> Offset(size.width - y, size.height + x)
                2 -> Offset(-x, size.height - y)
                else -> Offset(y, -x)
            }
            val first = point(-extent, 0f)
            if (side == 0) path.moveTo(first.x, first.y) else path.lineTo(first.x, first.y)
            val firstControl = point(-extent + a, 0f)
            val secondControl = point(-extent + a + b, 0f)
            val arcStart = point(-extent + q, d)
            path.cubicTo(firstControl.x, firstControl.y, secondControl.x, secondControl.y, arcStart.x, arcStart.y)
            val center = point(-r, r)
            path.arcTo(Rect(center.x - r, center.y - r, center.x + r, center.y + r), start + side * 90f, sweep, false)
            val thirdControl = point(0f, extent - a - b)
            val fourthControl = point(0f, extent - a)
            val last = point(0f, extent)
            path.cubicTo(thirdControl.x, thirdControl.y, fourthControl.x, fourthControl.y, last.x, last.y)
        }
        path.close()
        return Outline.Generic(path)
    }
}
