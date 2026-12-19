package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.Density
import java.awt.image.BufferedImage
import java.io.ByteArrayInputStream
import java.io.File
import javax.imageio.ImageIO
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class OverlayLayersRenderTest {
    private val recipes = listOf("base" to LabOverlayRecipes.base, "soft" to LabOverlayRecipes.soft,
        "strong" to LabOverlayRecipes.strong, "ghost" to LabOverlayRecipes.ghost)

    @Composable private fun Stripes() {
        Canvas(Modifier.fillMaxSize()) {
            for (x in 0 until size.width.toInt() step 8)
                drawRect(if ((x / 8) % 2 == 0) Color(0xFF111111) else Color(0xFFEEEEEE),
                    Offset(x.toFloat(), 0f), Size(8f, size.height))
        }
    }

    private fun render(name: String, recipe: LabOverlayRecipe, preferences: LabPreferences,
        withSource: Boolean = true, paintOnly: Boolean = false, edge: LabOverlayEdge = LabOverlayEdge.Top): BufferedImage {
        val theme = LabThemeState(initialLabColors(preferences), preferences)
        val scene = ImageComposeScene(320, 240, Density(1f)) {
            LabTheme(theme) {
                if (withSource) LabScene(Modifier.fillMaxSize(), background = { Stripes() }) {
                    if (paintOnly) Box(Modifier.fillMaxSize().background(theme.colors[recipe.paintRole]))
                    else LabOverlayLayer(recipe, Modifier.fillMaxSize(), edge)
                } else Box(Modifier.fillMaxSize()) {
                    Stripes()
                    LabOverlayLayer(recipe, Modifier.fillMaxSize(), edge)
                }
            }
        }
        try {
            var previous: ByteArray? = null
            var stable = 0
            var png = byteArrayOf()
            for (frame in 0 until 80) {
                png = scene.render(System.nanoTime()).use { it.encodeToData()!!.use { encoded -> encoded.bytes } }
                stable = if (previous?.contentEquals(png) == true) stable + 1 else 0
                if (frame >= 12 && stable >= 3) break
                previous = png
                Thread.sleep(5)
            }
            assertTrue(stable >= 3, "$name must settle before sampling pixels")
            System.getProperty("labui.overlay.artifacts")?.let { root ->
                File(root).mkdirs()
                File(root, "$name.png").writeBytes(png)
            }
            return ImageIO.read(ByteArrayInputStream(png))
        } finally { scene.close() }
    }

    private fun variance(image: BufferedImage, from: Float = .35f, to: Float = .65f): Double {
        var sum = 0.0; var square = 0.0; var count = 0
        for (y in (image.height * from).toInt() until (image.height * to).toInt()) {
            for (x in 40 until image.width - 40) {
                val value = (image.getRGB(x, y) shr 16) and 255
                sum += value; square += value * value; count++
            }
        }
        return square / count - (sum / count) * (sum / count)
    }

    @Test fun uniformRecipesBlurCapturedPixelsInBothThemes() {
        for (appearance in LabAppearance.entries) {
            val preferences = LabPreferences(appearance = appearance, reducedMotion = true)
            for ((name, recipe) in recipes.take(3)) {
                val sharp = variance(render("$name-${appearance.name}-paint", recipe, preferences, paintOnly = true))
                val blurred = variance(render("$name-${appearance.name}-blur", recipe, preferences))
                assertTrue(sharp > 50, "$name reference must retain visible stripes")
                assertTrue(blurred < sharp * .3, "$name must blur pixels, rather than only tint them: $blurred / $sharp")
            }
        }
    }

    @Test fun ghostProgressivePassFollowsItsChosenStrongEdge() {
        val preferences = LabPreferences(reducedMotion = true)
        val top = render("ghost-top", LabOverlayRecipes.ghost, preferences)
        val bottom = render("ghost-bottom", LabOverlayRecipes.ghost, preferences, edge = LabOverlayEdge.Bottom)
        assertTrue(variance(top, .1f, .25f) < variance(top, .85f, .95f) * .5)
        assertTrue(variance(bottom, .85f, .95f) < variance(bottom, .1f, .25f) * .5)
    }

    @Test fun missingSceneAndTransparencyPreferencesUseTheSameOpaqueFallback() {
        for (appearance in LabAppearance.entries) {
            val cases = listOf(
                Triple("no-scene", LabPreferences(appearance = appearance), false),
                Triple("reduced", LabPreferences(appearance = appearance, reducedTransparency = true), true),
                Triple("contrast", LabPreferences(appearance = appearance, increasedContrast = true), true),
            )
            for ((mode, preferences, source) in cases) for ((name, recipe) in recipes) {
                val image = render("$name-${appearance.name}-$mode", recipe, preferences, withSource = source)
                val expected = initialLabColors(preferences)[LabOverlayRecipes.fallbackRole].toArgb()
                assertEquals(expected, image.getRGB(160, 120), "$name/$mode must be opaque")
                assertEquals(0.0, variance(image), "$name/$mode must remove blur and grain")
            }
        }
    }
}
