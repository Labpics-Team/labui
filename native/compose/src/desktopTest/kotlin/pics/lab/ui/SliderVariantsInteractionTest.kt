package pics.lab.ui

import androidx.compose.foundation.layout.width
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.test.assertEquals
import kotlin.test.assertFalse

class SliderVariantsInteractionTest {
    @get:Rule val compose = createComposeRule()
    private fun theme(): LabThemeState {
        val preferences = LabPreferences(reducedMotion = true)
        return LabThemeState(initialLabColors(preferences), preferences)
    }

    @Test fun circularTouchKeepsAcceptedValueAndSaturatesAtTheSeam() {
        var value by mutableStateOf(listOf(25f))
        var request = value
        var accept = false
        val theme = theme()
        compose.setContent { LabTheme(theme) {
            LabSlider(value, { request = it; if (accept) value = it }, "Brightness",
                Modifier.width(144.dp), variant = LabSliderVariant.Circular)
        } }
        val thumb = compose.onNodeWithContentDescription("Brightness")
        val initial = thumb.fetchSemanticsNode().boundsInRoot
        val radius = initial.width * 46f / 12f
        val center = Offset(initial.center.x - radius, initial.center.y)
        fun point(fraction: Float): Offset {
            val angle = fraction * 2 * PI.toFloat() - PI.toFloat() / 2
            return center + Offset(cos(angle) * radius, sin(angle) * radius)
        }
        compose.onRoot().performTouchInput { click(point(.5f)) }
        compose.runOnIdle {
            assertEquals(listOf(50f), request)
            assertEquals(listOf(25f), value)
            accept = true
        }
        compose.onRoot().performTouchInput { click(point(.75f)) }
        compose.runOnIdle { assertEquals(listOf(75f), value) }
        thumb.performKeyInput { pressKey(Key.MoveEnd) }
        compose.runOnIdle { assertEquals(listOf(100f), value) }
        compose.onRoot().performTouchInput { down(point(1f)); moveTo(point(.02f)) }
        compose.runOnIdle { assertEquals(listOf(100f), value) }
        compose.onRoot().performTouchInput { moveTo(point(.98f)); up() }
        compose.runOnIdle { assertEquals(listOf(96f), value) }
        compose.onRoot().performTouchInput { click(center) }
        compose.runOnIdle { assertEquals(listOf(96f), value) }
    }

    @Test fun largeProjectsTheAuthoredIndicatorAcrossOrientationAndDirection() {
        var value by mutableStateOf(listOf(25f))
        var orientation by mutableStateOf(LabSliderOrientation.Horizontal)
        var direction by mutableStateOf(LayoutDirection.Ltr)
        val theme = theme()
        compose.setContent { LabTheme(theme) { CompositionLocalProvider(LocalLayoutDirection provides direction) {
            LabSlider(value, { value = it }, "Volume", Modifier.width(if (orientation == LabSliderOrientation.Horizontal) 320.dp else 56.dp).testTag("large"),
                variant = LabSliderVariant.Large, orientation = orientation)
        } } }
        val track = compose.onNodeWithTag("large")
        val thumb = compose.onNodeWithContentDescription("Volume")
        // The 56 dp track retains a visible 12 dp caption and an 8 dp field gap.
        track.assertHeightIsEqualTo(76.dp)
        thumb.assertWidthIsEqualTo(3.dp).assertHeightIsEqualTo(16.dp)
        track.performTouchInput { click(Offset(width / 2f - width * 13.5f / 320f, centerY)) }
        compose.runOnIdle { assertEquals(listOf(50f), value); value = listOf(25f); direction = LayoutDirection.Rtl }
        thumb.performKeyInput { pressKey(Key.DirectionLeft) }
        compose.runOnIdle { assertEquals(listOf(26f), value) }
        track.performTouchInput { click(Offset(1f, centerY)) }
        compose.runOnIdle { assertEquals(listOf(100f), value); orientation = LabSliderOrientation.Vertical; direction = LayoutDirection.Ltr }
        track.assertHeightIsEqualTo(260.dp)
        thumb.assertWidthIsEqualTo(16.dp).assertHeightIsEqualTo(3.dp)
        track.performTouchInput {
            val paintedHeight = width * 240f / 56f
            click(Offset(centerX, height - paintedHeight / 2f + paintedHeight * 13.5f / 240f))
        }
        compose.runOnIdle { assertEquals(listOf(50f), value) }
        thumb.performKeyInput { pressKey(Key.DirectionUp) }
        compose.runOnIdle { assertEquals(listOf(51f), value) }
    }

    @Test fun authoredRangesKeepNeighborBoundsReadOnlyAndDisabledSemantics() {
        var variant by mutableStateOf(LabSliderVariant.Circular)
        var value by mutableStateOf(listOf(20f, 80f))
        var request = value
        var readOnly by mutableStateOf(false)
        var enabled by mutableStateOf(true)
        val theme = theme()
        compose.setContent { LabTheme(theme) {
            LabSlider(value, { request = it }, "Range", Modifier.width(320.dp),
                variant = variant, enabled = enabled, readOnly = readOnly)
        } }
        for (next in listOf(LabSliderVariant.Circular, LabSliderVariant.Large)) {
            compose.runOnIdle { variant = next; enabled = true; readOnly = false; request = value }
            val thumb = compose.onNodeWithContentDescription("Range 1")
            thumb.performSemanticsAction(SemanticsActions.SetProgress) { it(95f) }
            compose.runOnIdle {
                assertEquals(listOf(80f, 80f), request)
                assertEquals(listOf(20f, 80f), value)
                request = value
                readOnly = true
            }
            assertFalse(thumb.fetchSemanticsNode().config.contains(SemanticsActions.SetProgress))
            thumb.performSemanticsAction(SemanticsActions.RequestFocus) { it() }
            thumb.performKeyInput { pressKey(Key.MoveEnd) }
            compose.runOnIdle { assertEquals(listOf(20f, 80f), request); enabled = false }
            thumb.assertIsNotEnabled()
            assertEquals(20f, thumb.fetchSemanticsNode().config[SemanticsProperties.ProgressBarRangeInfo].current)
        }
    }
}
