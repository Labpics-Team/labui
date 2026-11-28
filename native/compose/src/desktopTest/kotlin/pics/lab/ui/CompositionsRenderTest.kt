package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.test.*

class CompositionsRenderTest {
    private fun nodes(scene: ImageComposeScene): List<SemanticsNode> {
        fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
        return scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    }
    private fun settle(scene: ImageComposeScene, ready: AtomicBoolean): ByteArray {
        var previous: ByteArray? = null; var equal = 0
        repeat(100) {
            val bytes = scene.render().use { it.encodeToData()!!.use { data -> data.bytes } }
            equal = if (ready.get() && previous?.contentEquals(bytes) == true) equal + 1 else 0
            if (equal >= 3) return bytes
            previous = bytes; Thread.sleep(10)
        }
        error("Composition scene did not settle")
    }
    @Test fun acceptedStateAndAnnouncementsSurviveThemesAndLargeText() {
        for (appearance in LabAppearance.entries) for (fontScale in listOf(1f, 2f)) {
            val theme = LabPreferences(appearance = appearance).let { LabThemeState(initialLabColors(it), it) }
            val ready = AtomicBoolean(false)
            var visible by mutableStateOf(true)
            var state by mutableStateOf(LabDragButtonState.Idle)
            var calls = 0
            val scene = ImageComposeScene(640, 1100, Density(1f, fontScale)) {
                val font = labFontFamily(); val resolver = LocalFontFamilyResolver.current
                LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
                LabTheme(theme, font) { LabScene(Modifier.fillMaxSize(), background = {}) {
                    Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(24.dp), verticalArrangement = Arrangement.spacedBy(24.dp)) {
                        if (visible) LabAlert("Изменения сохранены", "Можно продолжать", onDismiss = { visible = false })
                        LabTimeline(listOf(LabTimelineItem("a", "Принято", status = LabTimelineStatus.Complete), LabTimelineItem("b", "В работе", status = LabTimelineStatus.Current), LabTimelineItem("c", "Доставка")))
                        LabChatBubble("Проверила новый вариант.", author = "Анна", timestamp = "18:45", delivery = LabChatDelivery.Read, direction = LabChatDirection.Outgoing)
                        LabDragButton({ calls++; state = LabDragButtonState.Success }, state = state, label = "Отправить")
                    }
                } }
            }
            try {
                val image = settle(scene, ready)
                System.getProperty("labui.compositions.artifacts")?.let { path -> File(path).mkdirs(); File(path, "composition-${appearance.name.lowercase()}-$fontScale.png").writeBytes(image) }
                assertTrue(nodes(scene).any { it.config.getOrNull(SemanticsProperties.ContentDescription)?.contains("Прочитано") == true })
                assertEquals(1, nodes(scene).count { it.config.getOrNull(SemanticsProperties.StateDescription) == "Текущий шаг" })
                val dismiss = nodes(scene).single { it.config.getOrNull(SemanticsProperties.ContentDescription)?.contains("Закрыть уведомление") == true }
                assertTrue(dismiss.config[SemanticsActions.OnClick].action!!.invoke())
                settle(scene, ready)
                assertFalse(visible)
                val confirm = nodes(scene).single { it.config.getOrNull(SemanticsProperties.ContentDescription)?.contains("Подтвердить") == true }
                assertTrue(confirm.config[SemanticsActions.OnClick].action!!.invoke())
                settle(scene, ready)
                assertEquals(1, calls)
                assertTrue(nodes(scene).any { it.config.contains(SemanticsProperties.Disabled) && it.config.getOrNull(SemanticsProperties.StateDescription) == "Готово" })
            } finally { scene.close() }
        }
    }
}
