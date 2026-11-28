package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.floor

public enum class LabChatMediaKind { Image, Video }
public enum class LabChatAttachmentKind { Playback, Document, Video, File, Image }
public enum class LabChatAction { Play, Pause, Download, Open }
@Immutable
public data class LabChatMediaAction(public val id: String, public val action: LabChatAction)
@Immutable
public data class LabChatMediaItem(
    public val id: String, public val kind: LabChatMediaKind, public val alt: String,
    public val playing: Boolean = false, public val loading: Boolean = false,
    public val duration: String = "", public val elapsed: String = "", public val sizeLabel: String = "",
    public val progress: Float? = null,
    public val aspectRatio: Float = LabComponents.ChatBubblePartsPlaceholderDefaultAspectRatio,
)
@Immutable
public data class LabChatAttachment(
    public val id: String, public val kind: LabChatAttachmentKind, public val title: String,
    public val description: String = "", public val playing: Boolean = false, public val progress: Float? = null,
)
@Immutable
public data class LabChatMediaLabels(
    public val play: String = "Воспроизвести", public val pause: String = "Приостановить",
    public val download: String = "Загрузить", public val open: String = "Открыть",
    public val loading: String = "Загрузка", public val progress: String = "Прогресс",
)

internal fun validateChatContent(items: List<LabChatMediaItem>, attachment: LabChatAttachment?) {
    require(items.size <= LabComponents.ChatBubblePartsMediaMaxQuantity.toInt()) { "ChatBubble accepts at most four media items per message" }
    require(items.all { it.aspectRatio.isFinite() && it.aspectRatio > 0f }) { "ChatBubble media aspect ratios must be finite and positive" }
    val ids = items.map { it.id } + listOfNotNull(attachment?.id)
    require(ids.all { it.isNotBlank() } && ids.distinct().size == ids.size) { "ChatBubble attachment ids must be non-empty and unique" }
}

private enum class ChatGlyph { Play, Pause, Download, Document, Video, File, Image }
private data class ChatPath(val path: Path, val x: Float, val y: Float)
@Composable
private fun ChatIcon(kind: ChatGlyph, diameter: Float, color: Color) {
    val source = remember(kind) { when (kind) {
        ChatGlyph.Play -> ChatPath(LabComponents.ChatBubblePartsIconsPlayPath, LabComponents.ChatBubblePartsIconsPlayX, LabComponents.ChatBubblePartsIconsPlayY)
        ChatGlyph.Pause -> ChatPath(LabComponents.ChatBubblePartsIconsPausePath, LabComponents.ChatBubblePartsIconsPauseX, LabComponents.ChatBubblePartsIconsPauseY)
        ChatGlyph.Download -> ChatPath(LabComponents.ChatBubblePartsIconsDownloadPath, LabComponents.ChatBubblePartsIconsDownloadX, LabComponents.ChatBubblePartsIconsDownloadY)
        ChatGlyph.Document -> ChatPath(LabComponents.ChatBubblePartsIconsDocumentPath, LabComponents.ChatBubblePartsIconsDocumentX, LabComponents.ChatBubblePartsIconsDocumentY)
        ChatGlyph.Video -> ChatPath(LabComponents.ChatBubblePartsIconsVideoPath, LabComponents.ChatBubblePartsIconsVideoX, LabComponents.ChatBubblePartsIconsVideoY)
        ChatGlyph.File -> ChatPath(LabComponents.ChatBubblePartsIconsFilePath, LabComponents.ChatBubblePartsIconsFileX, LabComponents.ChatBubblePartsIconsFileY)
        ChatGlyph.Image -> ChatPath(LabComponents.ChatBubblePartsIconsImagePath, LabComponents.ChatBubblePartsIconsImageX, LabComponents.ChatBubblePartsIconsImageY)
    } }
    Canvas(Modifier.size(diameter.dp).clearAndSetSemantics {}) {
        withTransform({
            scale(size.width / LabComponents.ChatBubblePartsIconsPlayViewBox, size.height / LabComponents.ChatBubblePartsIconsPlayViewBox, Offset.Zero)
            translate(source.x, source.y)
        }) { drawPath(source.path, color) }
    }
}

/** Shared Loader geometry and Motion lifecycle, with the media foreground role. */
@Composable
private fun ChatWaiting(diameter: Float, color: Color) {
    val motion = rememberLabProgressMotion(labProgressState(null, 0f, 100f), LabComponents.LoaderPeriodMs.toInt())
    val paints = remember(color) { LabComponents.LoaderSpokeOpacity.map { color.copy(alpha = color.alpha * it) } }
    Canvas(Modifier.size(diameter.dp).clearAndSetSemantics {}) {
        val unit = size.minDimension / LabComponents.LoaderViewBox
        val step = 360f / paints.size
        rotate(if (motion.running) floor(motion.phase.value * paints.size) * step else 0f) {
            for (index in paints.indices) rotate(index * step) {
                drawRoundRect(paints[index], Offset(LabComponents.LoaderSegmentX * unit, LabComponents.LoaderSegmentY * unit),
                    Size(LabComponents.LoaderSegmentWidth * unit, LabComponents.LoaderSegmentHeight * unit), CornerRadius(LabComponents.LoaderSegmentRadius * unit))
            }
        }
    }
}

@Composable
private fun ChatCompactProgress(value: Float?, label: String, modifier: Modifier = Modifier) {
    if (value == null || !value.isFinite()) return
    val state = labProgressState(value, 0f, 100f)
    val colors = LocalLabTheme.current.colors
    val track = colors[LabComponents.ChatBubblePartsOverlayFillRole].copy(alpha = LabComponents.ChatBubblePartsOverlayOpacity)
    val fill = colors[LabComponents.ChatBubblePartsProgressActiveRole]
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    Canvas(modifier.fillMaxWidth().height(LabComponents.ChatBubblePartsProgressHeight.dp).labProgressSemantics(state, label)) {
        drawRect(track)
        val width = size.width * state.fraction
        drawRect(fill, Offset(if (rtl) size.width - width else 0f, 0f), Size(width, size.height))
    }
}

@Composable
private fun ChatPlay(item: LabChatMediaItem, labels: LabChatMediaLabels, action: (LabChatMediaAction) -> Unit, modifier: Modifier) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val focused by interactions.collectIsFocusedAsState()
    val expanded = hovered && !item.loading
    val foreground = colors[LabComponents.ChatBubblePartsOverlayLabelRole]
    val label = "${if (item.loading) labels.loading else if (item.playing) labels.pause else labels.play}: ${item.alt}"
    Box(modifier.size((if (expanded) LabComponents.ChatBubblePartsPlayHoverDiameter else LabComponents.ChatBubblePartsPlayDiameter).dp)
        .clip(CircleShape).background(colors[LabComponents.ChatBubblePartsOverlayFillRole].copy(alpha =
            if (expanded) LabComponents.ChatBubblePartsOverlayHoverOpacity else LabComponents.ChatBubblePartsOverlayOpacity))
        .then(if (focused) Modifier.border(LabTokens.FocusRingWidth.dp, colors["border-focus"], CircleShape) else Modifier)
        .clickable(interactionSource = interactions, indication = null, enabled = !item.loading, role = Role.Button,
            onClick = { action(LabChatMediaAction(item.id, if (item.playing) LabChatAction.Pause else LabChatAction.Play)) })
        .semantics { contentDescription = label; if (item.loading) stateDescription = labels.loading }, contentAlignment = Alignment.Center) {
        if (item.loading) ChatWaiting(LabComponents.ChatBubblePartsPlayLoader, foreground)
        else ChatIcon(if (item.playing) ChatGlyph.Pause else ChatGlyph.Play,
            if (expanded) LabComponents.ChatBubblePartsPlayHoverIcon else LabComponents.ChatBubblePartsPlayIcon, foreground)
    }
}

@Composable
private fun ChatVideoIndicator(item: LabChatMediaItem, labels: LabChatMediaLabels, action: (LabChatMediaAction) -> Unit, modifier: Modifier) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val focused by interactions.collectIsFocusedAsState()
    val foreground = colors[LabComponents.ChatBubblePartsOverlayLabelRole]
    val style = LabType.body().withTypography(color = foreground,
        fontSize = LabComponents.ChatBubblePartsVideoTextFontSize.sp, lineHeight = LabComponents.ChatBubblePartsVideoTextLineHeight.sp,
        fontWeight = FontWeight(LabComponents.ChatBubblePartsVideoTextFontWeight.toInt()), letterSpacing = LabComponents.ChatBubblePartsVideoTextLetterSpacing.sp)
    val shape = RoundedCornerShape(LabComponents.ChatBubblePartsVideoRadius.dp)
    Row(modifier.clip(shape).background(colors[LabComponents.ChatBubblePartsOverlayFillRole].copy(alpha =
            if (hovered && !item.loading && !item.playing) LabComponents.ChatBubblePartsOverlayHoverOpacity else LabComponents.ChatBubblePartsOverlayOpacity))
        .then(if (focused) Modifier.border(LabTokens.FocusRingWidth.dp, colors["border-focus"], shape) else Modifier)
        .then(if (item.playing) Modifier else Modifier.clickable(interactionSource = interactions, indication = null,
            enabled = !item.loading, role = Role.Button, onClick = { action(LabChatMediaAction(item.id, LabChatAction.Download)) })
            .semantics { contentDescription = "${if (item.loading) labels.loading else labels.download}: ${item.alt}" })
        .padding(LabComponents.ChatBubblePartsVideoPadding.dp),
        horizontalArrangement = Arrangement.spacedBy((if (item.playing) LabComponents.ChatBubblePartsVideoTextGap else LabComponents.ChatBubblePartsVideoGap).dp),
        verticalAlignment = Alignment.CenterVertically) {
        if (item.playing) {
            LabText(item.elapsed.ifBlank { "00:00" }, style = style)
            LabText("/", Modifier.clearAndSetSemantics {}, style)
            LabText(item.duration.ifBlank { "—" }, style = style)
        } else {
            if (item.loading) ChatWaiting(LabComponents.ChatBubblePartsVideoIcon, foreground)
            else ChatIcon(ChatGlyph.Download, LabComponents.ChatBubblePartsVideoIcon, foreground)
            Column(verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubblePartsVideoTextGap.dp)) {
                LabText(item.duration.ifBlank { "—" }, style = style)
                if (item.sizeLabel.isNotEmpty()) LabText(item.sizeLabel, style = style.withTypography(color = colors[LabComponents.ChatBubblePartsOverlaySecondaryLabelRole]))
            }
        }
    }
}

/** One to four previews retaining their width/height ratios. Narrow videos scroll to keep controls usable. */
@Composable
internal fun ChatMediaContent(items: List<LabChatMediaItem>, labels: LabChatMediaLabels, action: (LabChatMediaAction) -> Unit,
    preview: (@Composable BoxScope.(LabChatMediaItem) -> Unit)?) {
    if (items.isEmpty()) return
    val colors = LocalLabTheme.current.colors
    val gap = LabComponents.ChatBubblePartsMediaGap.dp
    val fontScale = LocalDensity.current.fontScale
    BoxWithConstraints(Modifier.fillMaxWidth().clip(RoundedCornerShape(LabComponents.ChatBubblePartsPlaceholderRadius.dp))) {
        val controls = LabComponents.ChatBubblePartsPlayHoverDiameter + 2 * (LabComponents.ChatBubblePartsVideoPadding * 2 +
            LabComponents.ChatBubblePartsVideoTextLineHeight * fontScale * 2 + LabComponents.ChatBubblePartsVideoTextGap + LabComponents.ChatBubblePartsMediaInset)
        val ideal = (maxWidth - gap * (items.size - 1)) / items.size
        val videoRatio = items.maxOf { if (it.kind == LabChatMediaKind.Video) it.aspectRatio else 0f }
        val cell = if (videoRatio > 0f) ideal.coerceAtLeast((controls * videoRatio.coerceAtLeast(1f)).dp) else ideal
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(gap), verticalAlignment = Alignment.CenterVertically) {
            for (item in items) key(item.id) {
                Box(Modifier.width(cell).aspectRatio(item.aspectRatio).clip(RoundedCornerShape(LabComponents.ChatBubblePartsPlaceholderRadius.dp)).background(colors[LabComponents.ChatBubbleRolesPreview])) {
                    val modifier = Modifier.matchParentSize().then(if (item.kind == LabChatMediaKind.Image) Modifier.clickable(role = Role.Button,
                        onClick = { action(LabChatMediaAction(item.id, LabChatAction.Open)) }).semantics { contentDescription = "${labels.open}: ${item.alt}" } else Modifier)
                    Box(modifier, contentAlignment = Alignment.Center) {
                        if (preview != null) preview(item) else LabText(item.alt)
                    }
                    if (item.kind == LabChatMediaKind.Video) {
                        ChatPlay(item, labels, action, Modifier.align(Alignment.Center))
                        ChatVideoIndicator(item, labels, action, Modifier.align(Alignment.TopStart).padding(LabComponents.ChatBubblePartsMediaInset.dp))
                        ChatCompactProgress(item.progress, "${labels.progress}: ${item.alt}", Modifier.align(Alignment.BottomCenter))
                    }
                }
            }
        }
    }
}

@Composable
internal fun ChatAttachmentContent(item: LabChatAttachment, labels: LabChatMediaLabels, action: (LabChatMediaAction) -> Unit) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val focused by interactions.collectIsFocusedAsState()
    val request = if (item.kind == LabChatAttachmentKind.Playback) if (item.playing) LabChatAction.Pause else LabChatAction.Play else LabChatAction.Open
    val label = "${when (request) { LabChatAction.Play -> labels.play; LabChatAction.Pause -> labels.pause; else -> labels.open }}: ${item.title}"
    val glyph = when (item.kind) {
        LabChatAttachmentKind.Playback -> if (item.playing) ChatGlyph.Pause else ChatGlyph.Play
        LabChatAttachmentKind.Document -> ChatGlyph.Document; LabChatAttachmentKind.Video -> ChatGlyph.Video
        LabChatAttachmentKind.File -> ChatGlyph.File; LabChatAttachmentKind.Image -> ChatGlyph.Image
    }
    val brush = Brush.verticalGradient(listOf(Color.Transparent, colors[LabComponents.ChatBubblePartsIconButtonHighlightRole].copy(alpha = LabComponents.ChatBubblePartsIconButtonHighlightOpacity)))
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleAttachmentGap.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(LabComponents.ChatBubblePartsIconButtonDiameter.dp).clip(CircleShape)
            .background(colors[LabComponents.ChatBubblePartsIconButtonFillRole]).background(brush)
            .then(if (focused) Modifier.border(LabTokens.FocusRingWidth.dp, colors["border-focus"], CircleShape) else Modifier)
            .clickable(interactionSource = interactions, indication = null, role = Role.Button, onClick = { action(LabChatMediaAction(item.id, request)) })
            .semantics { contentDescription = label }, contentAlignment = Alignment.Center) {
            ChatIcon(glyph, LabComponents.ChatBubblePartsIconButtonIcon, colors[LabComponents.ChatBubblePartsIconButtonLabelRole])
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleGap.dp)) {
            LabText(item.title, style = LabType.body().withTypography(color = colors[LabComponents.ChatBubbleRolesLabel],
                fontSize = LabComponents.ChatBubbleTitleFontSize.sp, lineHeight = LabComponents.ChatBubbleTitleLineHeight.sp,
                fontWeight = FontWeight(LabComponents.ChatBubbleTitleFontWeight.toInt()), letterSpacing = LabComponents.ChatBubbleTitleLetterSpacing.sp))
            if (item.description.isNotEmpty()) LabText(item.description, style = LabType.body().withTypography(color = colors[LabComponents.ChatBubbleRolesCaption],
                fontSize = LabComponents.ChatBubbleCaptionFontSize.sp, lineHeight = LabComponents.ChatBubbleCaptionLineHeight.sp,
                fontWeight = FontWeight(LabComponents.ChatBubbleCaptionFontWeight.toInt()), letterSpacing = LabComponents.ChatBubbleCaptionLetterSpacing.sp))
            ChatCompactProgress(item.progress, "${labels.progress}: ${item.title}")
        }
    }
}
