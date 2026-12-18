package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** CPU offscreen evidence: real packaged Geist, no window or native solver process. */
class KbdRenderTest {
    private fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)

    private fun settle(scene: ImageComposeScene, ready: AtomicBoolean) {
        var previous: ByteArray? = null
        var equalFrames = 0
        repeat(100) {
            val bytes = scene.render().use { image -> image.encodeToData()!!.use { it.bytes } }
            equalFrames = if (ready.get() && previous?.contentEquals(bytes) == true) equalFrames + 1 else 0
            if (equalFrames >= 4) return
            previous = bytes
            Thread.sleep(10)
        }
        error("Kbd scene did not settle")
    }

    @Test fun authoredKeysKeepTypographyGeometryAndTextAtEveryScale() {
        val keys = listOf("⌘", "⇧", "Ф", "Ctrl+N")
        for (appearance in LabAppearance.entries) for (scale in listOf(1f, 1.25f, 2f)) {
            val theme = LabPreferences(appearance = appearance).let { LabThemeState(initialLabColors(it), it) }
            val ready = AtomicBoolean(false)
            val scene = ImageComposeScene(800, 380, Density(1f, scale)) {
                val font = labFontFamily()
                val resolver = LocalFontFamilyResolver.current
                LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
                LabTheme(theme, font) {
                    Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(24.dp),
                        verticalArrangement = Arrangement.spacedBy(24.dp)) {
                        for (size in LabKbdSize.entries) {
                            Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                                for (count in 1..4) LabKbd(keys.take(count), Modifier.testTag("${size.name}-$count"), size)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                                LabKbd(listOf("Control", "Shift", "Enter"), Modifier.testTag("${size.name}-long"), size)
                                LabKbd("Ctrl+N", Modifier.testTag("${size.name}-single-text"), size)
                            }
                        }
                        LabKbd("Escape", Modifier.testTag("single"))
                    }
                }
            }
            try {
                settle(scene, ready)
                val nodes = scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
                assertTrue(nodes.none { it.config.contains(SemanticsActions.OnClick) ||
                    it.config.contains(SemanticsActions.RequestFocus) || it.config.contains(SemanticsProperties.Role) })
                for (size in LabKbdSize.entries) for (count in 1..4) {
                    val node = nodes.single { it.config.getOrNull(SemanticsProperties.TestTag) == "${size.name}-$count" }
                    assertEquals(keys.take(count), node.config[SemanticsProperties.Text].map { it.text })
                    val height = if (size == LabKbdSize.Small) 12 * scale + 4 else 24 * scale
                    assertTrue(node.size.height >= height - 1, "${size.name}: $height minimum, got ${node.size.height}")
                    val minWidth = (if (size == LabKbdSize.Small) 16 else 24) * count + 2 * (count - 1)
                    assertTrue(node.size.width >= minWidth, "${size.name}: cap too narrow")
                }
                val layouts = scene.semanticsOwners.flatMap { walk(it.unmergedRootSemanticsNode) }
                    .flatMap { node -> mutableListOf<TextLayoutResult>().also {
                        node.config.getOrNull(SemanticsActions.GetTextLayoutResult)?.action?.invoke(it)
                    } }
                assertEquals(29, layouts.size)
                for (layout in layouts) {
                    assertEquals(FontWeight.Medium, layout.layoutInput.style.fontWeight)
                    assertEquals(theme.colors[LabComponents.KbdLabelRole], layout.layoutInput.style.color)
                    // With TextOverflow.Visible Skia retains the paragraph's available
                    // width, so didOverflowWidth compares it with the tight text box.
                    assertTrue(layout.multiParagraph.intrinsics.maxIntrinsicWidth <= layout.size.width + .01f,
                        "The complete key name must fit its measured box: ${layout.layoutInput.text}")
                    assertFalse(layout.isLineEllipsized(0))
                    assertEquals(androidx.compose.ui.text.style.TextOverflow.Visible, layout.layoutInput.overflow)
                }
                for (node in nodes.filter { it.config.contains(SemanticsProperties.TestTag) }) {
                    assertTrue(node.positionInRoot.y + node.size.height <= 380, "Every key stays in view")
                    assertTrue(node.positionInRoot.x + node.size.width <= 800, "The entire shortcut stays visible")
                }
                for (size in LabKbdSize.entries) {
                    val shortcut = nodes.single {
                        it.config.getOrNull(SemanticsProperties.TestTag) == "${size.name}-single-text"
                    }
                    assertEquals(listOf("Ctrl+N"), shortcut.config[SemanticsProperties.Text].map { it.text })
                }
            } finally { scene.close() }
        }
    }
}
