package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*

private data class FilePaper(val x: Float, val y: Float, val rotation: Float, val scale: Float, val front: Boolean)
private fun papers(active: Boolean, hover: Boolean): List<FilePaper> = when {
    active -> listOf(FilePaper(LabComponents.FileUploadIllustrationLayoutsActiveFrontX, LabComponents.FileUploadIllustrationLayoutsActiveFrontY,
        LabComponents.FileUploadIllustrationLayoutsActiveFrontRotation, LabComponents.FileUploadIllustrationLayoutsActiveFrontScale, true))
    hover -> listOf(
        FilePaper(LabComponents.FileUploadIllustrationLayoutsHoverLeftX, LabComponents.FileUploadIllustrationLayoutsHoverLeftY,
            LabComponents.FileUploadIllustrationLayoutsHoverLeftRotation, LabComponents.FileUploadIllustrationLayoutsHoverLeftScale, false),
        FilePaper(LabComponents.FileUploadIllustrationLayoutsHoverRightX, LabComponents.FileUploadIllustrationLayoutsHoverRightY,
            LabComponents.FileUploadIllustrationLayoutsHoverRightRotation, LabComponents.FileUploadIllustrationLayoutsHoverRightScale, false),
        FilePaper(LabComponents.FileUploadIllustrationLayoutsHoverFrontX, LabComponents.FileUploadIllustrationLayoutsHoverFrontY,
            LabComponents.FileUploadIllustrationLayoutsHoverFrontRotation, LabComponents.FileUploadIllustrationLayoutsHoverFrontScale, true))
    else -> listOf(
        FilePaper(LabComponents.FileUploadIllustrationLayoutsRestLeftX, LabComponents.FileUploadIllustrationLayoutsRestLeftY,
            LabComponents.FileUploadIllustrationLayoutsRestLeftRotation, LabComponents.FileUploadIllustrationLayoutsRestLeftScale, false),
        FilePaper(LabComponents.FileUploadIllustrationLayoutsRestRightX, LabComponents.FileUploadIllustrationLayoutsRestRightY,
            LabComponents.FileUploadIllustrationLayoutsRestRightRotation, LabComponents.FileUploadIllustrationLayoutsRestRightScale, false),
        FilePaper(LabComponents.FileUploadIllustrationLayoutsRestFrontX, LabComponents.FileUploadIllustrationLayoutsRestFrontY,
            LabComponents.FileUploadIllustrationLayoutsRestFrontRotation, LabComponents.FileUploadIllustrationLayoutsRestFrontScale, true))
}
private object FilePaperShape : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline =
        Outline.Generic(Path().apply {
            addPath(LabComponents.FileUploadIllustrationBodyPath)
            transform(Matrix().apply { scale(size.width / LabComponents.FileUploadIllustrationBodyWidth, size.height / LabComponents.FileUploadIllustrationBodyHeight) })
        })
}
@Composable
private fun FileIllustration(active: Boolean, hovered: Boolean) {
    val colors = LocalLabTheme.current.colors
    val layout = remember(active, hovered) { papers(active, hovered) }
    BoxWithConstraints(Modifier.widthIn(max = LabComponents.FileUploadIllustrationWidth.dp).fillMaxWidth().clearAndSetSemantics {}) {
        val fit = (maxWidth.value / LabComponents.FileUploadIllustrationWidth).coerceAtMost(1f)
        Box(Modifier.size((LabComponents.FileUploadIllustrationWidth * fit).dp, (LabComponents.FileUploadIllustrationHeight * fit).dp)) {
            for ((index, paper) in layout.withIndex()) key(index) {
                val scale = paper.scale * fit
                val shape = if (paper.front) FilePaperShape else RoundedCornerShape((LabComponents.FileUploadIllustrationBackRadius * scale).dp)
                val shadow = when {
                    hovered && !active -> LabComponents.FileUploadIllustrationHoverShadow
                    paper.front -> LabComponents.FileUploadIllustrationRestFrontShadow
                    else -> LabComponents.FileUploadIllustrationRestBackShadow
                }
                Canvas(Modifier.absoluteOffset((paper.x * fit).dp, (paper.y * fit).dp)
                    .size((LabComponents.FileUploadIllustrationBodyWidth * scale).dp, (LabComponents.FileUploadIllustrationBodyHeight * scale).dp)
                    .graphicsLayer { rotationZ = paper.rotation; transformOrigin = TransformOrigin(0f, 0f) }
                    .labShadow(shape, shadow)) {
                    withTransform({ scale(size.width / LabComponents.FileUploadIllustrationBodyWidth, size.height / LabComponents.FileUploadIllustrationBodyHeight, Offset.Zero) }) {
                        val fill = colors[LabComponents.FileUploadIllustrationPaperRole]
                        val border = colors[LabComponents.FileUploadRolesBorder]
                        if (paper.front) {
                            drawPath(LabComponents.FileUploadIllustrationBodyPath, fill)
                            drawPath(LabComponents.FileUploadIllustrationBodyPath, border, style = Stroke(LabComponents.FileUploadIllustrationFrontStroke))
                        } else {
                            val bounds = Size(LabComponents.FileUploadIllustrationBodyWidth, LabComponents.FileUploadIllustrationBodyHeight)
                            drawRoundRect(fill, size = bounds, cornerRadius = CornerRadius(LabComponents.FileUploadIllustrationBackRadius))
                            drawRoundRect(border, size = bounds, cornerRadius = CornerRadius(LabComponents.FileUploadIllustrationBackRadius), style = Stroke(LabComponents.FileUploadIllustrationBackStroke))
                        }
                        withTransform({ translate(LabComponents.FileUploadIllustrationLinesX, LabComponents.FileUploadIllustrationLinesY) }) {
                            val line = colors[LabComponents.FileUploadIllustrationLinesRole]
                            drawPath(LabComponents.FileUploadIllustrationLinesPath, line.copy(alpha = line.alpha * LabComponents.FileUploadIllustrationLineOpacity))
                        }
                        if (paper.front) withTransform({ translate(LabComponents.FileUploadIllustrationFoldX, LabComponents.FileUploadIllustrationFoldY) }) {
                            drawPath(LabComponents.FileUploadIllustrationFoldPath, Brush.linearGradient(
                                colorStops = arrayOf(LabComponents.FileUploadIllustrationFoldGradientStop to fill, 1f to colors[LabComponents.FileUploadIllustrationFoldRole]),
                                start = Offset(LabComponents.FileUploadIllustrationFoldGradientX1, LabComponents.FileUploadIllustrationFoldGradientY1),
                                end = Offset(LabComponents.FileUploadIllustrationFoldGradientX2, LabComponents.FileUploadIllustrationFoldGradientY2)))
                        }
                    }
                }
            }
        }
    }
}
@Composable
private fun FileGlyph(color: Color) {
    val path = remember { Path().apply { addPath(LabComponents.FileUploadIconPath); fillType = PathFillType.EvenOdd } }
    Canvas(Modifier.size(LabComponents.FileUploadInputIcon.dp).clearAndSetSemantics {}) {
        withTransform({ scale(size.width / LabComponents.FileUploadIconViewBox, size.height / LabComponents.FileUploadIconViewBox, Offset.Zero) }) {
            drawPath(path, color)
        }
    }
}

/** Both layouts share the same picker request; the parent supplies accepted state. */
@Composable
internal fun FileUploadControl(
    names: String, label: String, required: Boolean, enabled: Boolean, disabled: Boolean, busy: Boolean,
    invalid: Boolean, variant: LabFileUploadVariant, size: LabControlSize, strings: LabFileUploadStrings, browse: () -> Unit,
) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val focused by interactions.collectIsFocusedAsState()
    val active = names.isNotEmpty()
    val foreground = colors[if (disabled) LabComponents.FileUploadRolesDisabled else LabComponents.FileUploadRolesLabel]
    val secondary = colors[if (disabled) LabComponents.FileUploadRolesDisabled else LabComponents.FileUploadRolesSecondary]
    val border = colors[if (invalid) LabComponents.FileUploadRolesError else LabComponents.FileUploadRolesBorder]
    val actionLabel = strings.choose + ": " + label + if (active) ". " + names else ""
    val title = LabType.body().withTypography(color = foreground, fontSize = LabComponents.FileUploadZoneTitleFontSize.sp,
        lineHeight = LabComponents.FileUploadZoneTitleLineHeight.sp, fontWeight = FontWeight(LabComponents.FileUploadZoneTitleFontWeight.toInt()),
        letterSpacing = LabComponents.FileUploadZoneTitleLetterSpacing.sp)
    if (variant == LabFileUploadVariant.Input) {
        val metrics = when (size) { LabControlSize.Small -> LabComponents.FileUploadS; LabControlSize.Medium -> LabComponents.FileUploadM; LabControlSize.Large -> LabComponents.FileUploadL }
        val shape = RoundedCornerShape(metrics.radius.dp)
        val text = LabType.body().withTypography(color = foreground, fontSize = LabComponents.FileUploadInputTextFontSize.sp,
            lineHeight = LabComponents.FileUploadInputTextLineHeight.sp, fontWeight = FontWeight(LabComponents.FileUploadInputTextFontWeight.toInt()),
            letterSpacing = LabComponents.FileUploadInputTextLetterSpacing.sp)
        Row(Modifier.fillMaxWidth().heightIn(min = metrics.height.dp).clip(shape)
            .background(if (hovered && enabled) colors[LabComponents.FileUploadRolesHover] else Color.Transparent)
            .border(if (focused) LabTokens.FocusRingWidth.dp else LabComponents.FileUploadStroke.dp, if (focused) colors["border-focus"] else border, shape)
            .clickable(interactionSource = interactions, indication = null, enabled = enabled && !busy, role = Role.Button, onClick = browse)
            .semantics { contentDescription = actionLabel }
            .padding(horizontal = LabComponents.FileUploadInputPaddingX.dp, vertical = metrics.paddingY.dp),
            horizontalArrangement = Arrangement.spacedBy(LabComponents.FileUploadInputGap.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
            if (active) FileGlyph(secondary) else LabText(strings.choose, style = text)
            LabText(if (active) names else strings.empty, Modifier.weight(1f, fill = false), text.withTypography(color = if (active) foreground else secondary),
                maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    } else {
        val shape = RoundedCornerShape(LabComponents.FileUploadZoneRadius.dp)
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            val paddingX = (maxWidth * .08f).coerceAtMost(LabComponents.FileUploadZonePaddingX.dp)
            Column(Modifier.fillMaxWidth().heightIn(min = LabComponents.FileUploadZoneMinHeight.dp)
                .border(LabComponents.FileUploadStroke.dp, border, shape).background(colors[LabComponents.FileUploadRolesSurface], shape)
                .hoverable(interactions, enabled = enabled).padding(horizontal = paddingX, vertical = LabComponents.FileUploadZonePaddingY.dp),
                verticalArrangement = Arrangement.spacedBy(LabComponents.FileUploadZoneGap.dp, Alignment.CenterVertically),
                horizontalAlignment = Alignment.CenterHorizontally) {
                if (active) {
                    Column(Modifier.fillMaxWidth().then(if (focused) Modifier.border(LabTokens.FocusRingWidth.dp, colors["border-focus"], shape) else Modifier)
                        .clickable(interactionSource = interactions, indication = null, enabled = enabled && !busy, role = Role.Button, onClick = browse)
                        .semantics { contentDescription = actionLabel },
                        verticalArrangement = Arrangement.spacedBy(LabComponents.FileUploadZoneGap.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        if (!disabled) FileIllustration(true, hovered)
                        LabText(names, style = title)
                    }
                } else {
                    if (!disabled) FileIllustration(false, hovered)
                    LabText(label + if (required) " *" else "", Modifier.semantics { heading() }, title)
                    LabText(strings.or, style = LabType.body().withTypography(color = secondary, fontSize = LabComponents.FileUploadZoneCaptionFontSize.sp,
                        lineHeight = LabComponents.FileUploadZoneCaptionLineHeight.sp, fontWeight = FontWeight(LabComponents.FileUploadZoneCaptionFontWeight.toInt())))
                    LabButton(strings.choose, browse, intent = LabIntent.Accent, kind = LabButtonKind.Fill, size = LabControlSize.Large, enabled = enabled, loading = busy)
                }
            }
        }
    }
}
