package pics.lab.ui.sample

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pics.lab.ui.*

/** The example accepts requests; a production player supplies the same accepted state. */
@Composable
fun ChatMediaExample(theme: LabThemeState) {
    var clip by remember { mutableStateOf(LabChatMediaItem("clip", LabChatMediaKind.Video, "Обновление макета", duration = "00:10", sizeLabel = "12.0 KB", progress = 30f, aspectRatio = 16f / 9f)) }
    var request by remember { mutableStateOf("") }
    LabTheme(theme) {
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            LabChatBubble("Макет готов к проверке", kind = LabChatContentKind.ContentedText, color = LabChatBubbleColor.Mint,
                author = "Дизайн", quote = LabChatQuote("Команда", "Покажем обновлённую композицию"),
                quotePreview = { Box(Modifier.fillMaxSize().background(theme.colors["fill-accent"])) },
                timestamp = "12:40", delivery = LabChatDelivery.Delivered, mediaItems = listOf(clip),
                onMediaAction = {
                    request = "${it.id}: ${it.action}"
                    if (it.action == LabChatAction.Play || it.action == LabChatAction.Pause)
                        clip = clip.copy(playing = it.action == LabChatAction.Play, elapsed = "00:03")
                }, mediaPreview = { Box(Modifier.fillMaxSize().background(theme.colors["bg-static-dark"])) })
            LabText(request.ifBlank { "Управляйте видео кнопками сообщения" })
            LabTooltip("Действие обрабатывает приложение", type = LabTooltipType.Neutral, tail = LabTooltipTail.Bubble) { trigger ->
                LabButton("Как это работает", {}, trigger)
            }
        }
    }
}
