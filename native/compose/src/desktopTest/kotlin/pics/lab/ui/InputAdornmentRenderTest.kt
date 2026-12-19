package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** The slot marker measures consumer content; editor and caption use real font pixels. */
class InputAdornmentRenderTest {
    private fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
    private fun nodes(scene: ImageComposeScene) = scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    private fun field(scene: ImageComposeScene) = nodes(scene).single {
        it.config.contains(SemanticsActions.SetText)
    }
    private fun settle(scene: ImageComposeScene, ready: () -> Boolean = { true }): ByteArray {
        var previous: ByteArray? = null
        var equal = 0
        repeat(120) {
            val bytes = scene.render().use { it.encodeToData()!!.use { it.bytes } }
            equal = if (ready() && previous?.contentEquals(bytes) == true) equal + 1 else 0
            if (equal >= 4) return bytes
            previous = bytes
            Thread.sleep(10)
        }
        error("Input adornment scene did not settle")
    }

    @Test fun leadingKeepsTheAuthoredSlotAndMovesEditorAndCaptionTogether() {
        val output = File("build/input-adornment-render").apply { mkdirs() }
        // Figma Left-content 6044:2097 / 2094 / 2085: 16 dp glyph at x=12;
        // occupied side 32 dp, empty side 16 dp. These values are an independent oracle.
        val authoredHeights = mapOf(LabControlSize.Small to 36f, LabControlSize.Medium to 48f,
            LabControlSize.Large to 56f)
        for (appearance in LabAppearance.entries) for (direction in LayoutDirection.entries) {
            val prefs = LabPreferences(appearance = appearance, reducedMotion = true)
            val theme = LabThemeState(initialLabColors(prefs), prefs)
            val ready = AtomicBoolean(false)
            val bounds = mutableMapOf<LabControlSize, Rect>()
            val icons = mutableMapOf<LabControlSize, Rect>()
            val states = LabControlSize.entries.associateWith { TextFieldState("hello@labpics.ru") }
            var leading by mutableStateOf(false)
            val scene = ImageComposeScene(320, 280) {
                val font = labFontFamily()
                val resolver = LocalFontFamilyResolver.current
                LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
                CompositionLocalProvider(LocalLayoutDirection provides direction) { LabTheme(theme, font) {
                    Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(20.dp)) {
                        for (controlSize in LabControlSize.entries) LabInput(
                            states.getValue(controlSize), "Email", size = controlSize,
                            modifier = Modifier.width(288.dp).onGloballyPositioned { bounds[controlSize] = it.boundsInRoot() },
                            leading = if (!leading) null else ({
                                Box(Modifier.size(size).background(color)
                                    .onGloballyPositioned { icons[controlSize] = it.boundsInRoot() })
                            }),
                        )
                    }
                } }
            }
            try {
                settle(scene) { ready.get() }
                val before = scene.render().use { org.jetbrains.skia.Bitmap.makeFromImage(it) }
                try {
                    leading = true
                    val png = settle(scene) { ready.get() }
                    File(output, "leading-${appearance.name.lowercase()}-${direction.name.lowercase()}-100.png").writeBytes(png)
                    val after = scene.render().use { org.jetbrains.skia.Bitmap.makeFromImage(it) }
                    try {
                        for ((controlSize, height) in authoredHeights) {
                            val input = bounds.getValue(controlSize)
                            val icon = icons.getValue(controlSize)
                            assertEquals(height + 8f, input.height, "Leading must preserve $controlSize control height plus caption overhang")
                            assertEquals(16f, icon.width)
                            assertEquals(16f, icon.height)
                            assertEquals(input.top + 8f + height / 2f, icon.center.y)
                            assertEquals(if (direction == LayoutDirection.Ltr) input.left + 12f else input.right - 28f, icon.left)
                            val shift = if (direction == LayoutDirection.Ltr) 16 else -16
                            var editorInk = 0
                            var captionInk = 0
                            val background = theme.colors["bg-primary"].toArgb()
                            val foreground = theme.colors["label-primary"].toArgb()
                            for (y in input.top.roundToInt() until input.bottom.roundToInt()) {
                                for (x in input.left.roundToInt() + 20 until input.right.roundToInt() - 20) {
                                    val pixel = before.getColor(x, y)
                                    val caption = y < input.top.roundToInt() + 7 && pixel != background
                                    val editor = y >= input.top.roundToInt() + 12 && pixel == foreground
                                    if (caption || editor) {
                                        assertEquals(pixel, after.getColor(x + shift, y),
                                            "$controlSize/$direction: leading must move the same text pixels by 16 dp at ($x,$y)")
                                        if (caption) captionInk++ else editorInk++
                                    }
                                }
                            }
                            assertTrue(editorInk > 20, "The editor oracle must include real glyphs")
                            assertTrue(captionInk > 10, "The caption oracle must include real glyphs")
                        }
                    } finally { after.close() }
                } finally { before.close() }
            } finally { scene.close() }
        }
    }

    @Test fun leadingCoexistsWithPrefixAndTrailingWithoutReplacingTheEditor() {
        val prefs = LabPreferences(reducedMotion = true)
        val theme = LabThemeState(initialLabColors(prefs), prefs)
        val state = TextFieldState("Labpics")
        var leading by mutableStateOf(true)
        var chip by mutableStateOf(true)
        var error by mutableStateOf<String?>(null)
        var enabled by mutableStateOf(true)
        var iconColor = Color.Unspecified
        var prefixBounds = Rect.Zero
        var iconBounds = Rect.Zero
        var trailingBounds = Rect.Zero
        val ready = AtomicBoolean(false)
        val scene = ImageComposeScene(390, 320, Density(1f, 2f)) {
            val font = labFontFamily()
            val resolver = LocalFontFamilyResolver.current
            LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
            LabTheme(theme, font) {
                Box(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp)) {
                    LabInput(state, "Team", Modifier.width(358.dp), error = error, enabled = enabled,
                        leading = if (!leading) null else ({
                            SideEffect { iconColor = color }
                            Box(Modifier.size(size).background(color).onGloballyPositioned { iconBounds = it.boundsInRoot() })
                        }),
                        prefixContent = if (!chip) null else ({
                            LabChip("Design", mode = LabChipMode.Remove, onRemove = { chip = false }, accessibilityLabel = "Remove Design",
                                modifier = Modifier.onGloballyPositioned { prefixBounds = it.boundsInRoot() })
                        }),
                    ) {
                        // Existing trailing-lambda calls must still provide trailing content.
                        LabButton("Clear", { state.edit { replace(0, length, "") } },
                            Modifier.onGloballyPositioned { trailingBounds = it.boundsInRoot() },
                            size = LabControlSize.Small, kind = LabButtonKind.Ghost, enabled = enabled)
                    }
                }
            }
        }
        try {
            settle(scene) { ready.get() }
            assertTrue(prefixBounds.bottom <= iconBounds.top, "Prefix remains above the leading/editor row")
            assertTrue(iconBounds.right < trailingBounds.left, "Leading and trailing remain on opposite sides")
            assertEquals(theme.colors["label-secondary"], iconColor)
            val editor = field(scene)
            assertTrue(editor.config[SemanticsActions.RequestFocus].action!!.invoke())
            assertTrue(editor.config[SemanticsActions.SetSelection].action!!.invoke(1, 4, false))
            settle(scene) { ready.get() }
            assertEquals(theme.colors["label-accent"], iconColor)
            for (present in listOf(false, true)) {
                leading = present
                settle(scene) { ready.get() }
                assertEquals(editor.id, field(scene).id)
                assertEquals(TextRange(1, 4), state.selection)
                assertEquals(true, field(scene).config[SemanticsProperties.Focused])
            }
            error = "Check the team"
            settle(scene) { ready.get() }
            assertEquals(theme.colors["label-danger"], iconColor)
            enabled = false
            settle(scene) { ready.get() }
            assertEquals(theme.colors["label-tertiary"], iconColor)
            enabled = true
            error = null
            settle(scene) { ready.get() }
            val remove = nodes(scene).single {
                it.config.getOrNull(SemanticsProperties.ContentDescription)?.singleOrNull() == "Remove Design"
            }
            assertTrue(remove.config[SemanticsActions.OnClick].action!!.invoke())
            settle(scene) { ready.get() }
            assertEquals(editor.id, field(scene).id, "Removing prefix content must retain the native editor")
            val clear = nodes(scene).single {
                it.config.getOrNull(SemanticsProperties.Text)?.singleOrNull()?.text == "Clear" &&
                    it.config.contains(SemanticsActions.OnClick)
            }
            assertTrue(clear.config[SemanticsActions.OnClick].action!!.invoke())
            settle(scene) { ready.get() }
            assertEquals("", state.text.toString())
            assertTrue(field(scene).config[SemanticsActions.SetText].action!!.invoke(AnnotatedString("Ready")))
            assertEquals("Ready", state.text.toString())
            val output = File("build/input-adornment-render").apply { mkdirs() }
            File(output, "composition-light-ltr-200.png").writeBytes(settle(scene) { ready.get() })
        } finally { scene.close() }
    }
}
