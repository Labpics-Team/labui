package pics.lab.ui

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.semantics.SemanticsProperties
import org.junit.Rule
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class OverlaysInteractionTest {
    @get:Rule val compose = createComposeRule()
    private val preferences = LabPreferences(reducedMotion = true)
    private val theme = LabThemeState(initialLabColors(preferences), preferences)

    @Test fun nestedPopoverPreservesItsDialogAndReturnsFocus() {
        var open by mutableStateOf(false)
        var popover by mutableStateOf(false)
        var actions = 0
        compose.setContent {
            val trigger = remember { FocusRequester() }
            LabTheme(theme) { LabScene(Modifier.fillMaxSize(), background = {}) {
                LabButton("Открыть окно", { open = true }, Modifier.focusRequester(trigger))
                LabDialog(open, "Настройки", { open = false }, returnFocus = trigger) {
                    LabPopover(popover, "Дополнительно", { popover = false }, anchor = { anchor ->
                        LabButton("Дополнительные настройки", { popover = true }, anchor)
                    }) { LabButton("Применить", { actions++; popover = false }) }
                }
            } }
        }
        compose.onNodeWithText("Открыть окно").performClick()
        compose.onNodeWithText("Настройки").assertIsDisplayed()
        compose.onNodeWithText("Дополнительные настройки").performClick()
        compose.onNodeWithText("Применить").assertIsDisplayed().performClick()
        compose.runOnIdle { assertEquals(1, actions) }
        compose.onNodeWithText("Дополнительные настройки").assertIsFocused()
        compose.onNodeWithText("Настройки").assertIsDisplayed()
        compose.onNodeWithText("Дополнительные настройки").performKeyInput { pressKey(Key.Escape) }
        compose.onNodeWithText("Настройки").assertDoesNotExist()
        compose.onNodeWithText("Открыть окно").assertIsFocused()
    }

    @Test fun rejectedDismissDoesNotChangeAcceptedOpenState() {
        var accepted by mutableStateOf(false)
        var open by mutableStateOf(true)
        var requests = 0
        compose.setContent {
            LabTheme(theme) { LabScene(Modifier.fillMaxSize(), background = {}) {
                LabDialog(open, "Несохранённые изменения", { requests++; if (accepted) open = false }) {
                    LabText("Решение остаётся у приложения")
                }
            } }
        }
        compose.onNodeWithText("Закрыть").performClick()
        compose.runOnIdle { assertEquals(1, requests) }
        compose.onNodeWithText("Несохранённые изменения").assertIsDisplayed()
        compose.runOnIdle { accepted = true }
        compose.onNodeWithText("Закрыть").performClick()
        compose.onNodeWithText("Несохранённые изменения").assertDoesNotExist()
    }

    @Test fun alertDialogFocusesCancellationAndNeverAcceptsByItself() {
        var busy by mutableStateOf(false)
        var confirms = 0
        var cancellations = 0
        compose.setContent {
            LabTheme(theme) { LabScene(Modifier.fillMaxSize(), background = {}) {
                LabAlertDialog(true, "Удалить проект?", "Действие нельзя отменить.",
                    { confirms++ }, { cancellations++ }, busy = busy, danger = true)
            } }
        }
        compose.onNodeWithText("Отмена").assertIsFocused()
        compose.onNodeWithText("Подтвердить").performClick()
        compose.runOnIdle { assertEquals(1, confirms); assertEquals(0, cancellations) }
        compose.onNodeWithText("Удалить проект?").assertIsDisplayed()
        compose.runOnIdle { busy = true }
        compose.onNodeWithText("Отмена").assertIsNotEnabled()
        compose.onNodeWithText("Подтвердить").assertIsNotEnabled()
    }

    @Test fun rejectedSheetDragRestoresPositionAndUsesTheLatestDismissCallback() {
        var updated by mutableStateOf(false)
        var previousRequests = 0
        var currentRequests = 0
        compose.setContent {
            val trigger = remember { FocusRequester() }
            LabTheme(theme) { LabScene(Modifier.fillMaxSize(), background = {}) {
                LabSheetHost(true, "Черновик", if (updated) ({ currentRequests++ }) else ({ previousRequests++ }),
                    trigger, size = LabSheetSize.Half, material = LabMaterial.Solid,
                    content = { LabButton("Редактировать", {}, Modifier.focusRequester(trigger)) },
                    sheet = { LabText("Приложение сохраняет открытое состояние") })
            } }
        }
        val panel = compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, "Черновик"))
        val before = panel.fetchSemanticsNode().boundsInRoot
        compose.runOnIdle { updated = true }
        panel.performTouchInput { swipe(Offset(centerX, height * .03f), Offset(centerX, height * .6f), 400) }
        compose.runOnIdle { assertEquals(0, previousRequests); assertEquals(1, currentRequests) }
        panel.assertIsDisplayed()
        val after = panel.fetchSemanticsNode().boundsInRoot
        assertTrue(kotlin.math.abs(after.top - before.top) < 1f, "A rejected gesture must restore the accepted panel position")
    }

    @Test fun outsideDismissFollowsTheCurrentPolicyWhileTheDialogStaysOpen() {
        var closeOutside by mutableStateOf(false)
        var requests = 0
        val dismiss = { requests++; Unit }
        compose.setContent {
            LabTheme(theme) {
                LabDialog(true, "Политика закрытия", dismiss, closeOnInteractOutside = closeOutside) {
                    LabText("Окно остаётся открытым")
                }
            }
        }
        val panel = compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, "Политика закрытия"))
        panel.performTouchInput { click(Offset(-8f, -8f)) }
        compose.runOnIdle { assertEquals(0, requests); closeOutside = true }
        panel.performTouchInput { click(Offset(-8f, -8f)) }
        compose.runOnIdle { assertEquals(1, requests); closeOutside = false }
        panel.performTouchInput { click(Offset(-8f, -8f)) }
        compose.runOnIdle { assertEquals(1, requests) }
        panel.assertIsDisplayed()
    }
}
