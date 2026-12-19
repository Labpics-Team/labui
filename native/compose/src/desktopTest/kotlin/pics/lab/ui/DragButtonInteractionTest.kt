package pics.lab.ui

import androidx.compose.foundation.layout.width
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test
import kotlin.test.assertEquals

class DragButtonInteractionTest {
    @get:Rule val compose = createComposeRule()
    @Test fun partialTouchDragCancelsAndFullTouchDragConfirmsExactlyOnce() {
        var confirmations = emptyList<LabDragConfirmSource>()
        var direction by mutableStateOf(LayoutDirection.Ltr)
        val preferences = LabPreferences(reducedMotion = true)
        val theme = LabThemeState(initialLabColors(preferences), preferences)
        compose.setContent { LabTheme(theme) { CompositionLocalProvider(LocalLayoutDirection provides direction) {
            LabDragButton({ confirmations = confirmations + it }, Modifier.width(352.dp).testTag("drag"))
        } } }
        val track = compose.onNodeWithTag("drag")
        for (next in listOf(LayoutDirection.Ltr, LayoutDirection.Rtl)) {
            compose.runOnIdle { direction = next; confirmations = emptyList() }
            track.performTouchInput {
                val side = width * 28f / 352f
                val start = if (next == LayoutDirection.Ltr) side else width - side
                swipe(Offset(start, centerY), Offset(width * .4f, centerY), 300)
            }
            compose.runOnIdle { assertEquals(emptyList(), confirmations) }
            track.performTouchInput {
                val side = width * 28f / 352f
                val start = if (next == LayoutDirection.Ltr) side else width - side
                val end = if (next == LayoutDirection.Ltr) width - side else side
                swipe(Offset(start, centerY), Offset(end, centerY), 400)
            }
            compose.runOnIdle { assertEquals(listOf(LabDragConfirmSource.Drag), confirmations) }
        }
    }

    @Test fun disablingDuringTouchDragCancelsAndNextDragConfirmsOnce() {
        var confirmations = emptyList<LabDragConfirmSource>()
        var enabled by mutableStateOf(true)
        val preferences = LabPreferences(reducedMotion = true)
        val theme = LabThemeState(initialLabColors(preferences), preferences)
        compose.setContent { LabTheme(theme) {
            LabDragButton({ confirmations = confirmations + it }, Modifier.width(352.dp).testTag("drag"), enabled = enabled)
        } }
        val track = compose.onNodeWithTag("drag")
        val button = compose.onNodeWithContentDescription("Подтвердить")
        track.performTouchInput { down(Offset(width * 28f / 352f, centerY)); moveTo(center) }
        compose.runOnIdle { enabled = false }
        button.assertIsNotEnabled()
        track.performTouchInput { moveTo(Offset(width * 324f / 352f, centerY)); up() }
        compose.runOnIdle { assertEquals(emptyList(), confirmations) }

        compose.runOnIdle { enabled = true }
        button.assertIsEnabled()
        track.performTouchInput {
            swipe(Offset(width * 28f / 352f, centerY), Offset(width * 324f / 352f, centerY), 400)
        }
        compose.runOnIdle { assertEquals(listOf(LabDragConfirmSource.Drag), confirmations) }
    }

    @Test fun escapeCancelsAnActiveGestureAndKeyboardRemainsAnAlternative() {
        var confirmations = emptyList<LabDragConfirmSource>()
        var enabled by mutableStateOf(true)
        val preferences = LabPreferences(reducedMotion = true)
        val theme = LabThemeState(initialLabColors(preferences), preferences)
        compose.setContent { LabTheme(theme) {
            LabDragButton({ confirmations = confirmations + it }, Modifier.width(352.dp).testTag("drag"), enabled = enabled)
        } }
        val track = compose.onNodeWithTag("drag")
        val button = compose.onNodeWithContentDescription("Подтвердить")
        track.performTouchInput { down(Offset(width * 28f / 352f, centerY)); moveTo(center) }
        button.performKeyInput { pressKey(Key.Escape) }
        track.performTouchInput { moveTo(Offset(width * 324f / 352f, centerY)); up() }
        compose.runOnIdle { assertEquals(emptyList(), confirmations) }
        button.performKeyInput { pressKey(Key.Enter) }
        compose.runOnIdle { assertEquals(listOf(LabDragConfirmSource.Activation), confirmations); enabled = false }
        button.assertIsNotEnabled()
        track.performTouchInput { click(Offset(width * 28f / 352f, centerY)) }
        compose.runOnIdle { assertEquals(listOf(LabDragConfirmSource.Activation), confirmations) }
    }
}
