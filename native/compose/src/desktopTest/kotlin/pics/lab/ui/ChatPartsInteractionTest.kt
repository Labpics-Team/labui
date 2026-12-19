package pics.lab.ui

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test
import kotlin.test.*

class ChatPartsInteractionTest {
    @get:Rule val compose = createComposeRule()
    private val preferences = LabPreferences(reducedMotion = true)
    private val theme = LabThemeState(initialLabColors(preferences), preferences)

    @Test fun mediaRequestsKeepAcceptedStateAndExposeProgress() {
        var item by mutableStateOf(LabChatMediaItem("clip", LabChatMediaKind.Video, "Макет", duration = "00:10", sizeLabel = "12.0 KB", progress = 30f))
        val requests = mutableListOf<LabChatMediaAction>()
        compose.setContent { LabTheme(theme) {
            LabChatBubble("", Modifier.width(360.dp), mediaItems = listOf(item), onMediaAction = { requests += it })
        } }
        compose.onNodeWithContentDescription("Воспроизвести: Макет").performClick()
        compose.runOnIdle { assertEquals(listOf(LabChatMediaAction("clip", LabChatAction.Play)), requests); assertFalse(item.playing) }
        compose.onNodeWithContentDescription("Воспроизвести: Макет").assertExists()
        compose.onNodeWithContentDescription("Загрузить: Макет").performClick()
        compose.runOnIdle { assertEquals(LabChatAction.Download, requests.last().action); item = item.copy(playing = true, elapsed = "00:03", progress = 60f) }
        compose.onNodeWithContentDescription("Приостановить: Макет").assertIsDisplayed()
        compose.onNodeWithText("00:03").assertIsDisplayed()
        compose.onNodeWithContentDescription("Прогресс: Макет").assert(SemanticsMatcher.expectValue(SemanticsProperties.ProgressBarRangeInfo, ProgressBarRangeInfo(60f, 0f..100f)))
        compose.runOnIdle { item = item.copy(loading = true, playing = false) }
        compose.onAllNodesWithContentDescription("Загрузка: Макет").assertCountEquals(2)
        compose.onAllNodesWithContentDescription("Загрузка: Макет")[0].assertIsNotEnabled()
    }
    @Test fun attachmentButtonKeepsTheApplicationInControl() {
        var item by mutableStateOf(LabChatAttachment("audio", LabChatAttachmentKind.Playback, "Комментарий", progress = 50f))
        var request: LabChatMediaAction? = null
        compose.setContent { LabTheme(theme) {
            LabChatBubble("", Modifier.width(360.dp), attachment = item, onMediaAction = { request = it })
        } }
        compose.onNodeWithContentDescription("Воспроизвести: Комментарий").performClick()
        compose.runOnIdle { assertEquals(LabChatMediaAction("audio", LabChatAction.Play), request); item = item.copy(playing = true) }
        compose.onNodeWithContentDescription("Приостановить: Комментарий").performClick()
        compose.runOnIdle { assertEquals(LabChatAction.Pause, request?.action) }
    }
}
