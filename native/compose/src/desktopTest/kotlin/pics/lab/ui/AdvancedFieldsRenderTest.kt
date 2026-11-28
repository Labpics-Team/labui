package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEvent
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import java.io.File
import kotlin.test.*

class AdvancedFieldsRenderTest {
    private fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
    private fun nodes(scene: ImageComposeScene) = scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    private fun named(scene: ImageComposeScene, name: String) = nodes(scene).single {
        it.config.getOrNull(SemanticsProperties.ContentDescription)?.singleOrNull() == name
    }
    private fun theme(appearance: LabAppearance = LabAppearance.Light): LabThemeState {
        val preferences = LabPreferences(appearance = appearance, reducedMotion = true)
        return LabThemeState(initialLabColors(preferences), preferences)
    }
    private fun settle(scene: ImageComposeScene): ByteArray {
        var previous: ByteArray? = null
        var equal = 0
        repeat(120) {
            val png = scene.render(System.nanoTime()).use { it.encodeToData()!!.use { it.bytes } }
            equal = if (previous?.contentEquals(png) == true) equal + 1 else 0
            if (equal >= 4) return png
            previous = png; Thread.sleep(10)
        }
        error("Advanced field scene did not settle")
    }
    @OptIn(androidx.compose.ui.InternalComposeUiApi::class)
    private fun press(scene: ImageComposeScene, key: Key) {
        scene.sendKeyEvent(KeyEvent(key, KeyEventType.KeyDown)); scene.sendKeyEvent(KeyEvent(key, KeyEventType.KeyUp)); settle(scene)
    }
    private fun enter(scene: ImageComposeScene, label: String, text: String) {
        named(scene, label).config[SemanticsActions.SetText].action!!.invoke(AnnotatedString(text)); settle(scene)
    }

    @Test fun numberEditorPreservesDecimalStepsAndFiltersNativeInput() {
        val state = TextFieldState("0.2")
        val scene = ImageComposeScene(520, 160) { LabTheme(theme()) {
            LabNumberInput(state, "Amount", Modifier.width(480.dp), min = 0.0, max = 1.0, step = .1)
        } }
        try {
            settle(scene)
            named(scene, "Increase").config[SemanticsActions.OnClick].action!!.invoke(); settle(scene)
            assertEquals("0.3", state.text.toString())
            enter(scene, "Amount", "no-number")
            assertEquals("0.3", state.text.toString())
            named(scene, "Amount").config[SemanticsActions.RequestFocus].action!!.invoke(); settle(scene)
            press(scene, Key.PageUp)
            assertEquals("1", state.text.toString())
            assertTrue(named(scene, "Increase").config.contains(SemanticsProperties.Disabled))
        } finally { scene.close() }
    }

    @Test fun pinUsesOneSecureNativeEditorWithPasteAndCompletion() {
        val state = TextFieldState()
        var complete = ""
        var readOnly by mutableStateOf(false)
        val scene = ImageComposeScene(390, 180) { LabTheme(theme()) {
            LabPinInput(state, "Code", Modifier.padding(16.dp), count = 6, otp = true,
                readOnly = readOnly, onValueComplete = { complete = it })
        } }
        try {
            settle(scene)
            assertEquals(1, nodes(scene).count { it.config.contains(SemanticsActions.SetText) })
            enter(scene, "Code", "12 34-567")
            assertEquals("123456", state.text.toString())
            assertEquals("123456", complete)
            assertTrue(named(scene, "Code").config.contains(SemanticsProperties.Password))
            readOnly = true; settle(scene)
            val replace = named(scene, "Code").config.getOrNull(SemanticsActions.SetText)?.action
            assertFalse(replace?.invoke(AnnotatedString("654321")) ?: false)
            assertEquals("123456", state.text.toString())
        } finally { scene.close() }
    }

    @Test fun controlledSliderRequestsDoNotMoveARefusedThumbOrCrossItsNeighbor() {
        var values by mutableStateOf(listOf(20f, 60f))
        var request = values
        var accept = false
        var enabled by mutableStateOf(true)
        var direction by mutableStateOf(LayoutDirection.Ltr)
        val scene = ImageComposeScene(420, 180) { LabTheme(theme()) {
            CompositionLocalProvider(LocalLayoutDirection provides direction) {
                LabSlider(values, { request = it; if (accept) values = it }, "Range", Modifier.width(380.dp), enabled = enabled, step = 10f)
            }
        } }
        try {
            settle(scene)
            named(scene, "Range 1").config[SemanticsActions.SetProgress].action!!.invoke(95f); settle(scene)
            assertEquals(listOf(60f, 60f), request)
            assertEquals(listOf(20f, 60f), values)
            assertEquals(20f, named(scene, "Range 1").config[SemanticsProperties.ProgressBarRangeInfo].current)
            accept = true
            named(scene, "Range 1").config[SemanticsActions.SetProgress].action!!.invoke(42f); settle(scene)
            assertEquals(listOf(40f, 60f), values)
            named(scene, "Range 1").config[SemanticsActions.RequestFocus].action!!.invoke(); settle(scene)
            press(scene, Key.DirectionRight)
            assertEquals(listOf(50f, 60f), values)
            direction = LayoutDirection.Rtl; settle(scene)
            val first = named(scene, "Range 1").boundsInRoot
            val second = named(scene, "Range 2").boundsInRoot
            assertTrue(first.left > second.left)
            assertTrue(first.left >= 0f && first.right <= 380f)
            press(scene, Key.DirectionRight)
            assertEquals(listOf(40f, 60f), values)
            enabled = false; settle(scene)
            assertTrue(named(scene, "Range 1").config.contains(SemanticsProperties.Disabled))
            assertFalse(named(scene, "Range 1").config.contains(SemanticsActions.SetProgress))
        } finally { scene.close() }
    }

    @Test fun tagsRetainRefusedDraftThenClearOnlyAfterAcceptance() {
        var values by mutableStateOf(listOf("Design"))
        var request = values
        var accept = false
        val input = TextFieldState()
        val scene = ImageComposeScene(420, 240) { LabTheme(theme()) {
            LabTagsInput(values, { request = it; if (accept) values = it }, "Tags", Modifier.width(380.dp), inputState = input)
        } }
        try {
            settle(scene)
            named(scene, "Tags").config[SemanticsActions.RequestFocus].action!!.invoke(); settle(scene)
            enter(scene, "Tags", "QA")
            press(scene, Key.Enter)
            assertEquals(listOf("Design", "QA"), request)
            assertEquals(listOf("Design"), values)
            assertEquals("QA", input.text.toString())
            accept = true
            press(scene, Key.Enter)
            assertEquals(listOf("Design", "QA"), values)
            assertEquals("", input.text.toString())
            named(scene, "Remove QA").config[SemanticsActions.OnClick].action!!.invoke(); settle(scene)
            assertEquals(listOf("Design"), values)
        } finally { scene.close() }
    }

    @Test fun delayedTagsAcceptancePreservesNewDraftAndFocus() {
        var values by mutableStateOf(listOf("Design"))
        var requested = values
        val input = TextFieldState()
        val other = TextFieldState()
        val scene = ImageComposeScene(420, 280) { LabTheme(theme()) {
            Column {
                LabTagsInput(values, { requested = it }, "Tags", Modifier.width(380.dp), inputState = input)
                LabInput(other, "Other field", Modifier.width(380.dp))
            }
        } }
        try {
            settle(scene)
            named(scene, "Tags").config[SemanticsActions.RequestFocus].action!!.invoke(); settle(scene)
            enter(scene, "Tags", "QA"); press(scene, Key.Enter)
            assertEquals(listOf("Design", "QA"), requested)
            enter(scene, "Tags", "Release")
            named(scene, "Other field").config[SemanticsActions.RequestFocus].action!!.invoke(); settle(scene)
            values = requested; settle(scene)
            assertEquals("Release", input.text.toString())
            assertTrue(named(scene, "Other field").config.getOrNull(SemanticsProperties.Focused) == true)
        } finally { scene.close() }
    }

    @Test fun comboboxSearchKeepsAcceptedKeysAndClosesWhenDisabled() {
        var values by mutableStateOf(listOf("design"))
        var request = values
        var enabled by mutableStateOf(true)
        val items = listOf(LabSelectItem("design", "Design"), LabSelectItem("code", "Code"), LabSelectItem("locked", "Locked", true))
        val input = TextFieldState()
        val scene = ImageComposeScene(420, 420) { LabTheme(theme()) {
            LabCombobox(values, { request = it }, items, "Team", Modifier.width(380.dp), inputState = input, enabled = enabled)
        } }
        try {
            settle(scene)
            assertEquals("Design", input.text.toString())
            named(scene, "Team").config[SemanticsActions.RequestFocus].action!!.invoke(); settle(scene)
            assertTrue(nodes(scene).any { it.config.contains(SemanticsProperties.CollectionInfo) },
                "Native editor focus must open the option list before typing")
            enter(scene, "Team", "Code")
            assertEquals("Code", input.text.toString(), "Search draft must survive focus and popup creation")
            assertTrue(named(scene, "Team").config.getOrNull(SemanticsProperties.Focused) == true,
                "The nonmodal option list must retain editor focus")
            assertTrue(nodes(scene).any { it.config.contains(SemanticsProperties.CollectionInfo) },
                "Focused editing must keep the option list open")
            assertEquals("Code", named(scene, "Team").config.getOrNull(SemanticsProperties.StateDescription),
                "Search must resolve the active option before Enter")
            press(scene, Key.Enter)
            assertEquals(listOf("code"), request)
            assertEquals(listOf("design"), values)
            assertEquals("Design", input.text.toString())
            values = request; settle(scene)
            assertEquals("Code", input.text.toString())
            press(scene, Key.DirectionDown)
            enabled = false; settle(scene)
            assertFalse(nodes(scene).any { it.config.contains(SemanticsProperties.CollectionInfo) })
        } finally { scene.close() }
    }

    @Test fun authoredFieldsRenderAtPhoneWidthInBothThemesAndLargerText() {
        for (appearance in LabAppearance.entries) for (scale in listOf(1f, 1.5f)) {
            val theme = theme(appearance)
            val scene = ImageComposeScene(390, 960, Density(1f, scale)) { LabTheme(theme) {
                Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).verticalScroll(rememberScrollState()).padding(24.dp),
                    verticalArrangement = Arrangement.spacedBy(24.dp)) {
                    LabCombobox(listOf("design"), {}, listOf(LabSelectItem("design", "Дизайн")), "Команда")
                    LabNumberInput(remember { TextFieldState("12.5") }, "Бюджет", min = 0.0, max = 100.0, step = .5)
                    LabTagsInput(listOf("Система", "Проверка"), {}, "Метки")
                    LabPinInput(remember { TextFieldState("123") }, "Код подтверждения", count = 6)
                    LabSlider(listOf(25f, 75f), {}, "Диапазон", showValue = true)
                }
            } }
            try {
                val image = settle(scene)
                System.getProperty("labui.fields.artifacts")?.let { root ->
                    File(root).mkdirs()
                    File(root, "fields-${appearance.name.lowercase()}-${(scale * 100).toInt()}.png").writeBytes(image)
                }
                assertTrue(nodes(scene).filter { it.config.contains(SemanticsActions.SetText) }.all { it.boundsInRoot.right <= 390f })
            } finally { scene.close() }
        }
    }
}
