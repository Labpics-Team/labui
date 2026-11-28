package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

public enum class LabChatDelivery { Sending, Sent, Delivered, Read, Failed }
public enum class LabChatDirection { Incoming, Outgoing }
public enum class LabChatContentKind { Text, ContentedText, Content, File, Voice, Link }
@Immutable
public data class LabChatQuote(public val author: String, public val text: String)

/** Native content slots host the application's media, links and real actions. */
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
    content: (@Composable ColumnScope.() -> Unit)? = null,
) {
    validateChatContent(mediaItems, attachment)
    val colors = LocalLabTheme.current.colors
    val bodyStyle = LabType.body().withTypography(
        color = colors[LabComponents.ChatBubbleRolesLabel], fontSize = LabComponents.ChatBubbleBodyFontSize.sp,
        lineHeight = LabComponents.ChatBubbleBodyLineHeight.sp, fontWeight = FontWeight(LabComponents.ChatBubbleBodyFontWeight.toInt()),
        letterSpacing = LabComponents.ChatBubbleBodyLetterSpacing.sp)
    val titleStyle = bodyStyle.withTypography(
        color = colors[LabComponents.ChatBubbleRolesAuthor], fontSize = LabComponents.ChatBubbleTitleFontSize.sp,
        lineHeight = LabComponents.ChatBubbleTitleLineHeight.sp, fontWeight = FontWeight(LabComponents.ChatBubbleTitleFontWeight.toInt()),
        letterSpacing = LabComponents.ChatBubbleTitleLetterSpacing.sp)
    val captionStyle = bodyStyle.withTypography(
        color = colors[LabComponents.ChatBubbleRolesCaption], fontSize = LabComponents.ChatBubbleCaptionFontSize.sp,
        lineHeight = LabComponents.ChatBubbleCaptionLineHeight.sp, fontWeight = FontWeight(LabComponents.ChatBubbleCaptionFontWeight.toInt()),
        letterSpacing = LabComponents.ChatBubbleCaptionLetterSpacing.sp)
    val compact = kind == LabChatContentKind.File || kind == LabChatContentKind.Voice
    val surface = colors[if (direction == LabChatDirection.Outgoing) LabComponents.ChatBubbleRolesOutgoing else LabComponents.ChatBubbleRolesIncoming]
    val border = colors[LabComponents.ChatBubbleRolesBorder]
    val tailOnRight = (direction == LabChatDirection.Outgoing) == (LocalLayoutDirection.current == LayoutDirection.Ltr)
    Column(modifier.fillMaxWidth().padding(horizontal = LabComponents.ChatBubbleTailOverhang.dp), horizontalAlignment = if (direction == LabChatDirection.Outgoing) Alignment.End else Alignment.Start) {
        Column(Modifier.widthIn(max = LabComponents.ChatBubbleMaxWidth.dp)
            .background(surface,
                RoundedCornerShape(LabComponents.ChatBubbleRadius.dp))
            .border(1.dp, border, RoundedCornerShape(LabComponents.ChatBubbleRadius.dp))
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
            verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleGap.dp)) {
            author?.let { LabText(it, style = titleStyle) }
            quote?.let {
                Column(Modifier.background(colors[LabComponents.ChatBubbleRolesPreview], RoundedCornerShape(LabComponents.ChatBubblePreviewRadius.dp))
                    .padding(LabComponents.ChatBubbleAdditionalPadding.dp)) {
                    LabText(it.author, style = titleStyle)
                    LabText(it.text, style = bodyStyle)
                }
            }
            ChatMediaContent(mediaItems, mediaLabels, onMediaAction, mediaPreview)
            attachment?.let { ChatAttachmentContent(it, mediaLabels, onMediaAction) }
            if (kind == LabChatContentKind.ContentedText || kind == LabChatContentKind.Content) media?.invoke()
            if (text.isNotEmpty()) LabText(text, style = bodyStyle)
            if (kind == LabChatContentKind.Link) Column(Modifier.background(colors[LabComponents.ChatBubbleRolesPreview],
                RoundedCornerShape(LabComponents.ChatBubblePreviewRadius.dp)).padding(LabComponents.ChatBubblePreviewPadding.dp),
                verticalArrangement = Arrangement.spacedBy(LabComponents.ChatBubblePreviewGap.dp)) { content?.invoke(this) }
            else content?.invoke(this)
            if (timestamp != null || deliveryLabel != null || delivery != null) Row(Modifier.align(Alignment.End),
                horizontalArrangement = Arrangement.spacedBy(LabComponents.ChatBubbleGap.dp), verticalAlignment = Alignment.CenterVertically) {
                timestamp?.let { LabText(it, style = captionStyle) }
                val label = deliveryLabel ?: when (delivery) {
                    LabChatDelivery.Sending -> "Отправляется"; LabChatDelivery.Sent -> "Отправлено"
                    LabChatDelivery.Delivered -> "Доставлено"; LabChatDelivery.Read -> "Прочитано"
                    LabChatDelivery.Failed -> "Не отправлено"; null -> null
                }
                if (delivery == LabChatDelivery.Sent || delivery == LabChatDelivery.Delivered || delivery == LabChatDelivery.Read) {
                    val read = delivery == LabChatDelivery.Read
                    val paint = colors[if (read) LabComponents.ChatBubbleRolesAuthor else LabComponents.ChatBubbleRolesCaption]
                    Canvas(Modifier.size(LabComponents.ChatBubbleDeliverySingleViewBox.dp).semantics { contentDescription = label.orEmpty() }) {
                        withTransform({
                            scale(size.width / LabComponents.ChatBubbleDeliverySingleViewBox, size.height / LabComponents.ChatBubbleDeliverySingleViewBox, Offset.Zero)
                            translate(if (read) LabComponents.ChatBubbleDeliveryDoubleX else LabComponents.ChatBubbleDeliverySingleX,
                                if (read) LabComponents.ChatBubbleDeliveryDoubleY else LabComponents.ChatBubbleDeliverySingleY)
                        }) { drawPath(if (read) LabComponents.ChatBubbleDeliveryDoublePath else LabComponents.ChatBubbleDeliverySinglePath, paint) }
                    }
                } else label?.let { LabText(it, style = captionStyle) }
            }
            actions?.invoke()
        }
    }
}
