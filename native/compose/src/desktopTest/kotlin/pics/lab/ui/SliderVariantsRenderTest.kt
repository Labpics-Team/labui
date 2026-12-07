package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class SliderVariantsRenderTest {
    private fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)

    @Test fun authorStopsRemainVisibleAtPhoneWidthWithBothThemesAndLargerText() {
        for (appearance in LabAppearance.entries) for (scale in listOf(1f, 1.5f)) {
            val preferences = LabPreferences(appearance = appearance, reducedMotion = true)
            val theme = LabThemeState(initialLabColors(preferences), preferences)
            val scene = ImageComposeScene(390, 900, Density(1f, scale)) { LabTheme(theme) {
                Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(24.dp), verticalArrangement = Arrangement.spacedBy(24.dp)) {
                    for (value in listOf(0f, 25f, 50f, 75f, 100f)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
                            LabSlider(listOf(value), {}, "Круг ${value.toInt()}", Modifier.width(120.dp), variant = LabSliderVariant.Circular)
                            LabSlider(listOf(value), {}, "Яркость", Modifier.weight(1f), variant = LabSliderVariant.Large,
                                thumbLabel = { "Large ${value.toInt()}" })
                        }
                    }
                }
            } }
            try {
                var image = byteArrayOf()
                repeat(12) { image = scene.render(System.nanoTime()).use { it.encodeToData()!!.use { it.bytes } } }
                val thumbs = scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
                    .filter { it.config.getOrNull(SemanticsProperties.ProgressBarRangeInfo) != null }
                assertEquals(10, thumbs.size)
                assertTrue(thumbs.all { it.boundsInRoot.left >= 0 && it.boundsInRoot.right <= 390 && it.boundsInRoot.bottom <= 900 })
                System.getProperty("labui.slider.artifacts")?.let { root ->
                    File(root).mkdirs()
                    File(root, "sliders-${appearance.name.lowercase()}-${(scale * 100).toInt()}.png").writeBytes(image)
                }
            } finally { scene.close() }
        }
    }
}
