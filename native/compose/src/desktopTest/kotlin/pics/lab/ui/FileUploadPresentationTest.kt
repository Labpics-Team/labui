package pics.lab.ui

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test
import kotlin.test.*

class FileUploadPresentationTest {
    @get:Rule val compose = createComposeRule()
    private val preferences = LabPreferences(reducedMotion = true)
    private val theme = LabThemeState(initialLabColors(preferences), preferences)

    @Test fun inputUsesAuthoredHeightsAndOnlyRequestsThePicker() {
        var size by mutableStateOf(LabControlSize.Small)
        var names by mutableStateOf("")
        var disabled by mutableStateOf(false)
        var requests = 0
        compose.setContent { LabTheme(theme) {
            Box(Modifier.width(360.dp)) {
                FileUploadControl(names, "Attachments", false, !disabled, disabled, false, false,
                    LabFileUploadVariant.Input, size, LabFileUploadStrings.English, { requests++ })
            }
        } }
        for ((current, height) in listOf(LabControlSize.Small to 40.dp, LabControlSize.Medium to 48.dp, LabControlSize.Large to 56.dp)) {
            compose.runOnIdle { size = current }
            compose.onNodeWithContentDescription("Choose files: Attachments").assertHeightIsEqualTo(height)
        }
        compose.onNodeWithContentDescription("Choose files: Attachments").performClick()
        compose.runOnIdle { assertEquals(1, requests); assertEquals("", names); names = "report.txt" }
        compose.onNodeWithContentDescription("Choose files: Attachments. report.txt").assertIsDisplayed()
        compose.runOnIdle { disabled = true }
        compose.onNodeWithContentDescription("Choose files: Attachments. report.txt").assertIsNotEnabled()
        compose.runOnIdle { assertEquals(1, requests); assertEquals("report.txt", names) }
    }

    @Test fun dropzoneSwitchesToAcceptedFileAndRetainsAnAccessiblePickerAction() {
        var names by mutableStateOf("")
        var requests = 0
        compose.setContent { LabTheme(theme) {
            Box(Modifier.width(400.dp)) {
                FileUploadControl(names, "Add documents", false, true, false, false, false,
                    LabFileUploadVariant.Dropzone, LabControlSize.Medium, LabFileUploadStrings.English, { requests++ })
            }
        } }
        compose.onNodeWithText("Add documents").assertIsDisplayed()
        compose.onNode(hasClickAction() and hasText("Choose files")).assertHeightIsEqualTo(56.dp).performClick()
        compose.runOnIdle { assertEquals(1, requests); names = "report.txt" }
        compose.onNodeWithContentDescription("Choose files: Add documents. report.txt").assertIsDisplayed().performClick()
        compose.runOnIdle { assertEquals(2, requests); assertEquals("report.txt", names) }
    }
}
