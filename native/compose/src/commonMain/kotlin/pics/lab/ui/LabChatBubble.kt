package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

public enum class LabChatDelivery { Sending, Sent, Delivered, Read, Failed }
public enum class LabChatDirection { Incoming, Outgoing }
public enum class LabChatContentKind { Text, ContentedText, Content, File, Voice, Link }
@Immutable
public data class LabChatQuote(public val author: String, public val text: String)

/**
 * Native content slots host the application's media, links and real actions.
 * Content places status over the media; ContentedText joins media to the text surface.
 * Other message kinds keep status in a wrapping footer, without manual text splitting.
 * The application renders [quotePreview] inside the authored 44 dp thumbnail.
 */
@Composable
public fun LabChatBubble(
    text: String,
    modifier: Modifier = Modifier,
    direction: LabChatDirection = LabChatDirection.Incoming,
    kind: LabChatContentKind = LabChatContentKind.Text,
    author: String? = null,
    quote: LabChatQuote? = null,
    timestamp: String? = null,
    delivery: LabChatDelivery? = null,
    deliveryLabel: String? = null,
    hideTail: Boolean = false,
    mediaItems: List<LabChatMediaItem> = emptyList(),
    attachment: LabChatAttachment? = null,
    mediaLabels: LabChatMediaLabels = LabChatMediaLabels(),
    onMediaAction: (LabChatMediaAction) -> Unit = {},
    mediaPreview: (@Composable BoxScope.(LabChatMediaItem) -> Unit)? = null,
    media: (@Composable () -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    color: LabChatBubbleColor = LabComponents.ChatBubbleDefaultColor,
    quotePreview: (@Composable BoxScope.() -> Unit)? = null,
    content: (@Composable ColumnScope.() -> Unit)? = null,
) {
    validateChatContent(mediaItems, attachment)
    val colors = LocalLabTheme.current.colors
    val bodyStyle = LabType.body().withTypography(
        color = colors[LabComponents.ChatBubbleRolesLabel], fontSize = LabComponents.ChatBubbleBodyFontSize.sp,
        lineHeight = LabComponents.ChatBubbleBodyLineHeight.sp, fontWeight = FontWeight(LabComponents.ChatBubbleBodyFontWeight.toInt()),
        letterSpacing = LabComponents.ChatBubbleBodyLetterSpacing.sp)
    val titleStyle = bodyStyle.withTypography(
        color = colors[color.labelRole], fontSize = LabComponents.ChatBubbleTitleFontSize.sp,
        lineHeight = LabComponents.ChatBubbleTitleLineHeight.sp, fontWeight = FontWeight(LabComponents.ChatBubbleTitleFontWeight.toInt()),
        letterSpacing = LabComponents.ChatBubbleTitleLetterSpacing.sp)
    val accent = colors[color.role]
    val separateMedia = kind == LabChatContentKind.Content || kind == LabChatContentKind.ContentedText
    val hasMedia = mediaItems.isNotEmpty() || (separateMedia && media != null)
    val hasStatus = timestamp != null || delivery != null || deliveryLabel != null
    Column(modifier.fillMaxWidth().padding(horizontal = LabComponents.ChatBubbleTailOverhang.dp),
        horizontalAlignment = if (direction == LabChatDirection.Outgoing) Alignment.End else Alignment.Start) {
        if (separateMedia) {
            Column(Modifier.widthIn(max = LabComponents.ChatBubbleMaxWidth.dp),
                verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubblePartsMediaGap.dp)) {
                ChatAdditional(author, quote, quotePreview, accent, titleStyle, bodyStyle)
                if (hasMedia) {
                    val joined = kind == LabChatContentKind.ContentedText
                    val shape = RoundedCornerShape(topStart = LabComponents.ChatBubbleRadius.dp,
                        topEnd = LabComponents.ChatBubbleRadius.dp,
                        bottomStart = if (joined) 0.dp else LabComponents.ChatBubbleRadius.dp,
                        bottomEnd = if (joined) 0.dp else LabComponents.ChatBubbleRadius.dp)
                    Box(Modifier.fillMaxWidth().clip(shape)) {
                        Column(verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubblePartsMediaGap.dp)) {
                            ChatMediaContent(mediaItems, mediaLabels, onMediaAction, mediaPreview)
                            media?.invoke()
                        }
                        if (kind == LabChatContentKind.Content) ChatStatus(timestamp, delivery, deliveryLabel,
                            Modifier.align(Alignment.BottomEnd).padding(LabComponents.ChatBubbleStatusOverlayInset.dp), overlay = true)
                    }
                }
                if (kind == LabChatContentKind.ContentedText) {
                    ChatSurface(direction, hideTail, compact = false, joined = hasMedia, modifier = Modifier.fillMaxWidth()) {
                        attachment?.let { ChatAttachmentContent(it, mediaLabels, onMediaAction) }
                        if (text.isNotEmpty()) LabText(text, style = bodyStyle)
                        content?.invoke(this)
                        ChatStatus(timestamp, delivery, deliveryLabel, Modifier.align(Alignment.End))
                        actions?.invoke()
                    }
                } else {
                    // Caller content remains visible below an unframed media message.
                    if (attachment != null || text.isNotEmpty() || content != null || actions != null || (!hasMedia && hasStatus)) {
                        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleGap.dp)) {
                            attachment?.let { ChatAttachmentContent(it, mediaLabels, onMediaAction) }
                            if (text.isNotEmpty()) LabText(text, style = bodyStyle)
                            content?.invoke(this)
                            if (!hasMedia) ChatStatus(timestamp, delivery, deliveryLabel, Modifier.align(Alignment.End))
                            actions?.invoke()
                        }
                    }
                }
            }
        } else ChatSurface(direction, hideTail, compact = kind == LabChatContentKind.File || kind == LabChatContentKind.Voice) {
            ChatAdditional(author, quote, quotePreview, accent, titleStyle, bodyStyle)
            if (kind == LabChatContentKind.Link) {
                if (text.isNotEmpty()) LabText(text, style = bodyStyle)
                if (content != null || mediaItems.isNotEmpty()) Column(
                    Modifier.chatAccent(accent, LabComponents.ChatBubblePreviewRadius)
                        .padding(LabComponents.ChatBubblePreviewPadding.dp),
                    verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubblePreviewGap.dp)) {
                    content?.invoke(this)
                    ChatMediaContent(mediaItems, mediaLabels, onMediaAction, mediaPreview)
                }
                attachment?.let { ChatAttachmentContent(it, mediaLabels, onMediaAction) }
            } else {
                ChatMediaContent(mediaItems, mediaLabels, onMediaAction, mediaPreview)
                attachment?.let { ChatAttachmentContent(it, mediaLabels, onMediaAction) }
                if (text.isNotEmpty()) LabText(text, style = bodyStyle)
                content?.invoke(this)
            }
            ChatStatus(timestamp, delivery, deliveryLabel, Modifier.align(Alignment.End))
            actions?.invoke()
        }
    }
}

/** The border occupies the logical start, including in right-to-left conversations. */
private fun Modifier.chatAccent(accent: Color, radius: Float): Modifier =
    clip(RoundedCornerShape(radius.dp))
        .background(accent.copy(alpha = accent.alpha * LabComponents.ChatBubbleAdditionalTintOpacity))
        .drawBehind {
            val border = LabComponents.ChatBubbleAdditionalBorderWidth.dp.toPx()
            drawRect(accent, Offset(if (layoutDirection == LayoutDirection.Rtl) size.width - border else 0f, 0f), Size(border, size.height))
        }

@Composable
private fun ChatAdditional(author: String?, quote: LabChatQuote?, preview: (@Composable BoxScope.() -> Unit)?,
    accent: Color, titleStyle: TextStyle, bodyStyle: TextStyle) {
    if (author == null && quote == null) return
    Column(Modifier.padding(bottom = if (quote != null) LabComponents.ChatBubbleAdditionalPaddingBottom.dp else 0.dp),
        verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleAdditionalGap.dp)) {
        author?.let { LabText(it, style = titleStyle, maxLines = 1, overflow = TextOverflow.Ellipsis) }
        quote?.let {
            Row(Modifier.chatAccent(accent, LabComponents.ChatBubbleAdditionalRadius)
                .padding(start = (LabComponents.ChatBubbleAdditionalPadding + LabComponents.ChatBubbleAdditionalBorderWidth).dp,
                    end = LabComponents.ChatBubbleAdditionalPadding.dp, top = LabComponents.ChatBubbleAdditionalPadding.dp,
                    bottom = LabComponents.ChatBubbleAdditionalPadding.dp),
                horizontalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleAdditionalReplyGap.dp)) {
                if (preview != null) Box(Modifier.size(LabComponents.ChatBubbleAdditionalThumbnailSize.dp)
                    .clip(RoundedCornerShape(LabComponents.ChatBubbleAdditionalThumbnailRadius.dp)), content = preview)
                Column(Modifier.weight(1f, fill = false),
                    verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleAdditionalTextGap.dp)) {
                    LabText(it.author, style = titleStyle, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    LabText(it.text, style = bodyStyle, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
        }
    }
}

@Composable
private fun ChatSurface(direction: LabChatDirection, hideTail: Boolean, compact: Boolean, joined: Boolean = false,
    modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val colors = LocalLabTheme.current.colors
    val surface = colors[if (direction == LabChatDirection.Outgoing) LabComponents.ChatBubbleRolesOutgoing else LabComponents.ChatBubbleRolesIncoming]
    val border = colors[LabComponents.ChatBubbleRolesBorder]
    val shape = RoundedCornerShape(topStart = if (joined) 0.dp else LabComponents.ChatBubbleRadius.dp,
        topEnd = if (joined) 0.dp else LabComponents.ChatBubbleRadius.dp,
        bottomStart = LabComponents.ChatBubbleRadius.dp, bottomEnd = LabComponents.ChatBubbleRadius.dp)
    val tailOnRight = (direction == LabChatDirection.Outgoing) == (LocalLayoutDirection.current == LayoutDirection.Ltr)
    Column(modifier.widthIn(max = LabComponents.ChatBubbleMaxWidth.dp).background(surface, shape).border(1.dp, border, shape)
        .drawBehind {
            val unit = 1.dp.toPx()
            if (!hideTail) withTransform({
                if (tailOnRight) translate(size.width - (LabComponents.ChatBubbleTailWidth - LabComponents.ChatBubbleTailOverhang) * unit,
                    size.height - LabComponents.ChatBubbleTailHeight * unit)
                else {
                    translate((LabComponents.ChatBubbleTailWidth - LabComponents.ChatBubbleTailOverhang) * unit,
                        size.height - LabComponents.ChatBubbleTailHeight * unit)
                    scale(-1f, 1f, Offset.Zero)
                }
                scale(unit, unit, Offset.Zero)
                translate(LabComponents.ChatBubbleTailFillX, LabComponents.ChatBubbleTailFillY)
            }) {
                drawPath(LabComponents.ChatBubbleTailFillPath, surface)
                drawPath(LabComponents.ChatBubbleTailBorderPath, surface)
                drawPath(LabComponents.ChatBubbleTailBorderPath, border)
            }
        }
        .padding(horizontal = (if (compact) LabComponents.ChatBubbleCompactPadding else LabComponents.ChatBubblePaddingX).dp,
            vertical = LabComponents.ChatBubblePaddingY.dp),
        verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleGap.dp), content = content)
}

@Composable
private fun ChatStatus(timestamp: String?, delivery: LabChatDelivery?, deliveryLabel: String?,
    modifier: Modifier = Modifier, overlay: Boolean = false) {
    if (timestamp == null && delivery == null && deliveryLabel == null) return
    val colors = LocalLabTheme.current.colors
    val style = LabType.body().withTypography(
        color = colors[if (overlay) LabComponents.ChatBubbleStatusRolesOverlay else LabComponents.ChatBubbleStatusRolesTime],
        fontSize = LabComponents.ChatBubbleCaptionFontSize.sp, lineHeight = LabComponents.ChatBubbleCaptionLineHeight.sp,
        fontWeight = FontWeight(LabComponents.ChatBubbleCaptionFontWeight.toInt()), letterSpacing = LabComponents.ChatBubbleCaptionLetterSpacing.sp)
    val backdrop = if (overlay) Modifier.background(
        colors[LabComponents.ChatBubbleStatusRolesOverlayFill],
        RoundedCornerShape(LabComponents.ChatBubbleStatusOverlayRadius.dp)).padding(LabComponents.ChatBubbleStatusOverlayPadding.dp) else Modifier
    Row(modifier.then(backdrop).heightIn(min = LabComponents.ChatBubbleStatusMinHeight.dp),
        horizontalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleStatusGap.dp), verticalAlignment = Alignment.CenterVertically) {
        timestamp?.let { LabText(it, Modifier.weight(1f, fill = false).widthIn(min = LabComponents.ChatBubbleStatusTimeMinWidth.dp)
            .heightIn(min = LabComponents.ChatBubbleStatusMinHeight.dp), style = style, maxLines = 1, overflow = TextOverflow.Ellipsis) }
        val label = deliveryLabel ?: when (delivery) {
            LabChatDelivery.Sending -> "Отправляется"; LabChatDelivery.Sent -> "Отправлено"
            LabChatDelivery.Delivered -> "Доставлено"; LabChatDelivery.Read -> "Прочитано"
            LabChatDelivery.Failed -> "Не отправлено"; null -> null
        }
        if (delivery == LabChatDelivery.Sent || delivery == LabChatDelivery.Delivered || delivery == LabChatDelivery.Read) {
            val read = delivery == LabChatDelivery.Read
            val paint = colors[when {
                overlay && delivery == LabChatDelivery.Sent -> LabComponents.ChatBubbleStatusRolesOverlaySent
                overlay -> LabComponents.ChatBubbleStatusRolesOverlay
                delivery == LabChatDelivery.Sent -> LabComponents.ChatBubbleStatusRolesSent
                else -> LabComponents.ChatBubbleStatusRolesReceived
            }]
            Canvas(Modifier.size(LabComponents.ChatBubbleDeliverySingleViewBox.dp).semantics { contentDescription = label.orEmpty() }) {
                withTransform({
                    scale(size.width / LabComponents.ChatBubbleDeliverySingleViewBox, size.height / LabComponents.ChatBubbleDeliverySingleViewBox, Offset.Zero)
                    translate(if (read) LabComponents.ChatBubbleDeliveryDoubleX else LabComponents.ChatBubbleDeliverySingleX,
                        if (read) LabComponents.ChatBubbleDeliveryDoubleY else LabComponents.ChatBubbleDeliverySingleY)
                }) { drawPath(if (read) LabComponents.ChatBubbleDeliveryDoublePath else LabComponents.ChatBubbleDeliverySinglePath, paint) }
            }
        } else label?.let { LabText(it, style = style) }
    }
}
