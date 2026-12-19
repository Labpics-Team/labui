package pics.lab.ui

import androidx.compose.animation.core.LinearEasing
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import dev.chrisbanes.haze.HazeInput
import dev.chrisbanes.haze.HazeProgressive
import dev.chrisbanes.haze.HazeSourceSelection
import dev.chrisbanes.haze.blur.HazeBlurStyle
import dev.chrisbanes.haze.blur.hazeBlur

@Immutable
public data class LabVeilPass(val startRadius: Float, val radius: Float, val noiseOpacity: Float)

/** Only generated author recipes can be constructed; paint and optics stay together. */
@Immutable
public class LabOverlayRecipe internal constructor(
    internal val paintRole: String,
    internal val passes: List<LabVeilPass>,
)

/** The strong edge of a progressive overlay. Uniform overlays have no direction. */
public enum class LabOverlayEdge { Top, Bottom, Left, Right }

/** Decorative authored backdrop. LabScene supplies its retained background; no focus or dismissal behavior is added. */
@Composable
public fun LabOverlayLayer(
    recipe: LabOverlayRecipe = LabOverlayRecipes.base,
    modifier: Modifier = Modifier,
    edge: LabOverlayEdge = LabOverlayEdge.Top,
) {
    val capture = LocalLabCapture.current
    val source = remember(capture) { capture?.let { HazeInput.Sources(it) } }
    OverlayLayer(recipe, modifier, edge, source)
}

/** A Sheet samples only content behind the modal, never the modal or itself. */
@Composable
internal fun LabModalVeil(modifier: Modifier = Modifier) {
    val capture = LocalLabCapture.current
    val input = remember(capture) {
        capture?.let { HazeInput.Sources(it, HazeSourceSelection.Behind.where { source -> source.zIndex < 2f }) }
    }
    OverlayLayer(LabSheetMaterial.ghost, modifier, LabSheetMaterial.ghostEdge, input)
}

@Composable
private fun OverlayLayer(recipe: LabOverlayRecipe, modifier: Modifier, edge: LabOverlayEdge, input: HazeInput?) {
    val theme = LocalLabTheme.current
    val reduced = theme.preferences.reducedTransparency || theme.preferences.increasedContrast || input == null
    Box(modifier.clearAndSetSemantics {}) {
        if (!reduced && input != null) VeilLayers(recipe.passes, recipe.passes.lastIndex, input, edge)
        Box(Modifier.fillMaxSize().background(theme.colors[if (reduced) LabOverlayRecipes.fallbackRole else recipe.paintRole]))
    }
}

private fun orient(point: Offset, edge: LabOverlayEdge): Offset = when (edge) {
    LabOverlayEdge.Top -> point
    LabOverlayEdge.Bottom -> Offset(1 - point.x, 1 - point.y)
    LabOverlayEdge.Left -> Offset(point.y, point.x)
    LabOverlayEdge.Right -> Offset(1 - point.y, 1 - point.x)
}

@Composable
private fun VeilLayers(passes: List<LabVeilPass>, index: Int, source: HazeInput, edge: LabOverlayEdge) {
    val pass = passes[index]
    val density = LocalDensity.current.density
    var dimensions by remember { mutableStateOf(IntSize.Zero) }
    val hasGradient = pass.startRadius != pass.radius
    val extent = if (hasGradient) dimensions else IntSize.Zero
    val style = remember(pass, density, extent, edge) {
        HazeBlurStyle {
            blurRadius(hazeRadius(pass.radius, density).dp)
            noiseFactor(0f)
            backgroundColor(Color.Transparent)
            if (hasGradient) {
                val from = orient(Offset(LabVeils.startX, LabVeils.startY), edge)
                val to = orient(Offset(LabVeils.endX, LabVeils.endY), edge)
                progressive(HazeProgressive.LinearGradient(
                    easing = LinearEasing,
                    start = Offset(extent.width * from.x, extent.height * from.y),
                    end = Offset(extent.width * to.x, extent.height * to.y),
                    startIntensity = if (pass.radius == 0f) 0f else pass.startRadius / pass.radius,
                    endIntensity = 1f,
                ))
            }
        }
    }
    Box(Modifier.fillMaxSize().onSizeChanged { dimensions = it }.labNoise(pass.noiseOpacity)
        .hazeBlur(if (index == 0) source else HazeInput.Content, style)) {
        if (index > 0) VeilLayers(passes, index - 1, source, edge)
    }
}
