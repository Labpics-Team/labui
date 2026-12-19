package pics.lab.ui.sample

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.test.*
import pics.lab.ui.LabAppearance
import pics.lab.ui.LabPreferences
import pics.lab.ui.LabThemeState
import pics.lab.ui.initialLabColors
import pics.lab.ui.labFontFamily

/** Runs the public media/quote/color API against the installed Maven SDK, without source substitution. */
class ChatConsumerTest {
    private fun nodes(scene: ImageComposeScene): List<SemanticsNode> {
        fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
        return scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    }
    private fun settle(scene: ImageComposeScene, ready: AtomicBoolean): ByteArray {
        var previous: ByteArray? = null; var equal = 0
        repeat(120) {
            val bytes = scene.render().use { image -> image.encodeToData()!!.use { it.bytes } }
            equal = if (ready.get() && previous?.contentEquals(bytes) == true) equal + 1 else 0
            if (equal >= 3) return bytes
            previous = bytes; Thread.sleep(10)
        }
        error("Installed Chat consumer did not settle")
    }
    @Test fun installedMediaQuoteAndColorAcceptTheApplicationsPlaybackState() {
        val output = File("build/chat-consumer").apply { mkdirs() }
        for (appearance in LabAppearance.entries) for (scale in listOf(1f, 2f)) {
            val preferences = LabPreferences(appearance = appearance, reducedMotion = true)
            val theme = LabThemeState(initialLabColors(preferences), preferences)
            val ready = AtomicBoolean(false)
            val scene = ImageComposeScene(400, 1000, Density(1f, scale)) {
                val font = labFontFamily(); val resolver = LocalFontFamilyResolver.current
                LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
                Box(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp)) { ChatMediaExample(theme) }
            }
            fun action(label: String) = nodes(scene).single {
                it.config.getOrNull(SemanticsProperties.ContentDescription)?.singleOrNull() == "$label: Обновление макета"
            }
            fun hasText(text: String) = nodes(scene).any { node -> node.config.getOrNull(SemanticsProperties.Text)?.any { it.text == text } == true }
            try {
                settle(scene, ready)
                assertTrue(hasText("Команда")); assertTrue(hasText("Покажем обновлённую композицию"))
                assertTrue(action("Воспроизвести").config[SemanticsActions.OnClick].action!!.invoke())
                val playing = settle(scene, ready)
                assertTrue(hasText("clip: Play")); assertTrue(hasText("00:03"))
                assertTrue(action("Приостановить").config[SemanticsActions.OnClick].action!!.invoke())
                settle(scene, ready)
                assertTrue(hasText("clip: Pause")); action("Воспроизвести")
                File(output, "chat-consumer-${appearance.name.lowercase()}-${(scale * 100).toInt()}.png").writeBytes(playing)
            } finally { scene.close() }
        }
    }
}
