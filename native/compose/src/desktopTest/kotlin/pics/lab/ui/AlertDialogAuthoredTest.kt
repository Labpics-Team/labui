package pics.lab.ui

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** Dimensions measured from Figma 6109:3720, exercised through the public composition. */
class AlertDialogAuthoredTest {
    @get:Rule val compose = createComposeRule()
    private val title = "Are you absolutely sure?"
    private val description = "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
    private val preferences = LabPreferences(reducedMotion = true)
    private val theme = LabThemeState(initialLabColors(preferences), preferences)

    @Test fun mediumUsesTheAuthoredCompositionAndSafeActionOrder() {
        compose.setContent {
            LabTheme(theme) { LabScene(Modifier.fillMaxSize(), background = {}) {
                LabAlertDialog(true, title, description, {}, {}, confirmLabel = "Continue", cancelLabel = "Cancel")
            } }
        }
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, title))
            .assertWidthIsEqualTo(480.dp).assertHeightIsEqualTo(260.dp)
        val confirm = compose.onNodeWithText("Continue")
        val cancel = compose.onNodeWithText("Cancel")
        confirm.assertWidthIsEqualTo(200.dp).assertHeightIsEqualTo(48.dp)
        cancel.assertWidthIsEqualTo(200.dp).assertHeightIsEqualTo(48.dp).assertIsFocused()
        assertTrue(confirm.fetchSemanticsNode().boundsInRoot.left < cancel.fetchSemanticsNode().boundsInRoot.left)
    }

    @Test fun controlledCancellationBusyAndLiveContentUseTheSameModalExecutor() {
        var busy by mutableStateOf(false)
        var open by mutableStateOf(true)
        var label by mutableStateOf(title)
        var requests = 0
        var confirms = 0
        compose.setContent {
            LabTheme(theme) { LabScene(Modifier.fillMaxSize(), background = {}) {
                LabAlertDialog(open, label, description, { confirms++ }, { requests++ },
                    confirmLabel = "Continue", cancelLabel = "Cancel", busy = busy)
            } }
        }
        compose.onNodeWithText("Cancel").performClick()
        compose.runOnIdle { assertEquals(1, requests) }
        compose.onNodeWithText(title).assertIsDisplayed()
        compose.onNodeWithText("Continue").performClick()
        compose.runOnIdle { assertEquals(1, confirms); label = "Updated question" }
        compose.onNodeWithText("Updated question").assertIsDisplayed()
        compose.runOnIdle { busy = true }
        compose.onNodeWithText("Cancel").assertIsNotEnabled()
        compose.onNodeWithText("Continue").assertIsNotEnabled()
        compose.onNodeWithText("Updated question").performKeyInput { pressKey(Key.Escape) }
        compose.runOnIdle { assertEquals(1, requests); open = false }
        compose.onNodeWithText("Updated question").assertDoesNotExist()
    }
}
