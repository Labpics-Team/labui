package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import kotlinx.coroutines.delay

public enum class LabOverlaySize { S, M, L }
public enum class LabOverlayPlacement { Top, Bottom, Start, End }
public enum class LabTooltipAlignment { Start, Center, End }
public enum class LabTooltipType { Neutral, Inverted, Accent }
public enum class LabTooltipTail { Chevron, Bubble }

/** Logical sides, flip when space runs out, then clamp to the usable viewport. */
internal class LabOverlayPosition(
    private val side: LabOverlayPlacement,
    private val gap: Int,
    private val alignment: LabTooltipAlignment = LabTooltipAlignment.Center,
    private val arrowInset: Int = 0,
    private val onPositioned: (LabOverlayPlacement, IntOffset) -> Unit = { _, _ -> },
) : PopupPositionProvider {
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize): IntOffset {
        val start = if (layoutDirection == LayoutDirection.Ltr) anchorBounds.left - popupContentSize.width - gap else anchorBounds.right + gap
        val end = if (layoutDirection == LayoutDirection.Ltr) anchorBounds.right + gap else anchorBounds.left - popupContentSize.width - gap
        val centerX = when (alignment) {
            LabTooltipAlignment.Center -> anchorBounds.left + (anchorBounds.width - popupContentSize.width) / 2
            LabTooltipAlignment.Start -> if (layoutDirection == LayoutDirection.Ltr) anchorBounds.center.x - arrowInset else anchorBounds.center.x - popupContentSize.width + arrowInset
            LabTooltipAlignment.End -> if (layoutDirection == LayoutDirection.Ltr) anchorBounds.center.x - popupContentSize.width + arrowInset else anchorBounds.center.x - arrowInset
        }
        val centerY = when (alignment) {
            LabTooltipAlignment.Center -> anchorBounds.top + (anchorBounds.height - popupContentSize.height) / 2
            LabTooltipAlignment.Start -> anchorBounds.center.y - arrowInset
            LabTooltipAlignment.End -> anchorBounds.center.y - popupContentSize.height + arrowInset
        }
        val top = anchorBounds.top - popupContentSize.height - gap
        val bottom = anchorBounds.bottom + gap
        fun fitsX(x: Int) = x >= gap && x + popupContentSize.width <= windowSize.width - gap
        fun fitsY(y: Int) = y >= gap && y + popupContentSize.height <= windowSize.height - gap
        val resolved = when (side) {
            LabOverlayPlacement.Top -> if (fitsY(top) || !fitsY(bottom)) side else LabOverlayPlacement.Bottom
            LabOverlayPlacement.Bottom -> if (fitsY(bottom) || !fitsY(top)) side else LabOverlayPlacement.Top
            LabOverlayPlacement.Start -> if (fitsX(start) || !fitsX(end)) side else LabOverlayPlacement.End
            LabOverlayPlacement.End -> if (fitsX(end) || !fitsX(start)) side else LabOverlayPlacement.Start
        }
        val position = when (resolved) {
            LabOverlayPlacement.Top -> IntOffset(centerX, top)
            LabOverlayPlacement.Bottom -> IntOffset(centerX, bottom)
            LabOverlayPlacement.Start -> IntOffset(start, centerY)
            LabOverlayPlacement.End -> IntOffset(end, centerY)
        }
        val clamped = IntOffset(position.x.coerceIn(0, (windowSize.width - popupContentSize.width).coerceAtLeast(0)),
            position.y.coerceIn(0, (windowSize.height - popupContentSize.height).coerceAtLeast(0)))
        onPositioned(resolved, anchorBounds.center - clamped)
        return clamped
    }
}

/** One platform modal executor; the component supplies its panel composition. */
@Composable
private fun LabModalPanel(
    open: Boolean,
    title: String,
    onDismissRequest: () -> Unit,
    modifier: Modifier,
    maximumWidth: Dp,
    material: LabMaterial,
    shape: androidx.compose.ui.graphics.Shape,
    shadows: List<LabShadowLayer>,
    strokeWidth: Dp,
    strokeRole: String,
    dismissible: Boolean,
    closeOnInteractOutside: Boolean,
    returnFocus: FocusRequester?,
    initialFocus: FocusRequester?,
    strokeAlignment: LabStrokeAlignment = LabStrokeAlignment.Outside,
    content: @Composable BoxScope.() -> Unit,
) {
    require(title.isNotBlank()) { "Dialog requires a visible title" }
    val colors = LocalLabTheme.current.colors
    var wasOpen by remember { mutableStateOf(false) }
    val panelFocus = remember { FocusRequester() }
    val dismiss = { if (dismissible) onDismissRequest() }
    LaunchedEffect(open) {
        if (!open && wasOpen) { withFrameNanos {}; returnFocus?.requestFocus() }
        wasOpen = open
    }
    if (!open) return
    LabModal(dismiss) {
        LaunchedEffect(Unit) { withFrameNanos {}; (initialFocus ?: panelFocus).requestFocus() }
        Box(Modifier.fillMaxSize().onPreviewKeyEvent {
            if (it.key == Key.Escape && it.type == KeyEventType.KeyDown) { dismiss(); true } else false
        }) {
            LabOverlayLayer(LabOverlayRecipes.base, Modifier.matchParentSize()
                .pointerInput(dismissible, onDismissRequest, closeOnInteractOutside) { detectTapGestures { if (closeOnInteractOutside) dismiss() } }
                .clearAndSetSemantics {})
            BoxWithConstraints(Modifier.fillMaxSize().safeDrawingPadding().imePadding().padding(LabTokens.Space6.dp), contentAlignment = Alignment.Center) {
                LabSurface(LabMaterials.elevated,
                    modifier.widthIn(max = maximumWidth).fillMaxWidth().heightIn(max = maxHeight)
                        .focusRequester(panelFocus).focusable().semantics { paneTitle = title; isTraversalGroup = true },
                    material, shape, shadows, strokeWidth, colors[strokeRole], strokeAlignment, content)
            }
        }
    }
}

/** Platform modal owns focus containment, IME and back handling. Open state belongs to the caller. */
@Composable
public fun LabDialog(
    open: Boolean,
    title: String,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    description: String = "",
    size: LabOverlaySize = LabOverlaySize.M,
    material: LabMaterial = LabMaterial.Solid,
    dismissible: Boolean = true,
    showClose: Boolean = dismissible,
    closeOnInteractOutside: Boolean = true,
    dismissLabel: String = "Закрыть",
    returnFocus: FocusRequester? = null,
    initialFocus: FocusRequester? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val colors = LocalLabTheme.current.colors
    val width = when (size) { LabOverlaySize.S -> LabTokens.SizeOverlay24; LabOverlaySize.M -> LabTokens.SizeOverlay32; LabOverlaySize.L -> LabTokens.SizeOverlay40 }.dp
    val padding = when (size) { LabOverlaySize.S -> LabTokens.Space4; LabOverlaySize.M -> LabTokens.Space6; LabOverlaySize.L -> LabTokens.Space8 }.dp
    LabModalPanel(open, title, onDismissRequest, modifier, width, material,
        RoundedCornerShape(LabTokens.RadiusM.dp), LabShadows.modal, 1.dp, "border-soft",
        dismissible, closeOnInteractOutside, returnFocus, initialFocus) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(padding), verticalArrangement = Arrangement.spacedBy(LabTokens.Space4.dp)) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(LabTokens.Space2.dp)) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(LabTokens.Space2.dp)) {
                    LabText(title, Modifier.semantics { heading() }, LabType.title())
                    if (description.isNotEmpty()) LabText(description, style = LabType.body().withTypography(color = colors["label-secondary"]))
                }
                if (showClose) LabButton(dismissLabel, { if (dismissible) onDismissRequest() }, size = LabControlSize.Small, kind = LabButtonKind.Ghost, intent = LabIntent.Neutral)
            }
            content()
        }
    }
}

/** Authored M composition. Confirmation never accepts itself; open belongs to the caller. */
@Composable
public fun LabAlertDialog(
    open: Boolean,
    title: String,
    description: String,
    onConfirm: () -> Unit,
    onCancel: () -> Unit,
    modifier: Modifier = Modifier,
    confirmLabel: String = "Подтвердить",
    cancelLabel: String = "Отмена",
    danger: Boolean = false,
    busy: Boolean = false,
    returnFocus: FocusRequester? = null,
    size: LabOverlaySize = LabOverlaySize.M,
    material: LabMaterial = LabMaterial.Solid,
) {
    val colors = LocalLabTheme.current.colors
    val cancelFocus = remember { FocusRequester() }
    val metrics = when (size) { LabOverlaySize.S -> LabComponents.AlertDialogS; LabOverlaySize.M -> LabComponents.AlertDialogM; LabOverlaySize.L -> LabComponents.AlertDialogL }
    val shape = remember { LabSmoothCornerShape(LabComponents.AlertDialogRadius.dp, LabComponents.AlertDialogCornerSmoothing) }
    LabModalPanel(open, title, onCancel, modifier, metrics.width.dp, material, shape,
        LabComponents.AlertDialogShadow, LabComponents.AlertDialogStrokeWidth.dp, LabComponents.AlertDialogRolesBorder,
        !busy, false, returnFocus, if (busy) null else cancelFocus, LabStrokeAlignment.Center) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(metrics.padding.dp),
            verticalArrangement = Arrangement.spacedBy(metrics.sectionGap.dp)) {
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(LabComponents.AlertDialogLabelsGap.dp)) {
                LabText(title, Modifier.semantics { heading() }, LabType.title().withTypography(
                    color = colors[LabComponents.AlertDialogRolesLabel],
                    fontSize = LabComponents.AlertDialogTitleFontSize.sp,
                    lineHeight = LabComponents.AlertDialogTitleLineHeight.sp,
                    fontWeight = FontWeight(LabComponents.AlertDialogTitleFontWeight.toInt()),
                    letterSpacing = LabComponents.AlertDialogTitleLetterSpacing.sp))
                if (description.isNotEmpty()) LabText(description, style = LabType.body().withTypography(
                    color = colors[LabComponents.AlertDialogRolesDescription],
                    fontSize = LabComponents.AlertDialogDescriptionFontSize.sp,
                    lineHeight = LabComponents.AlertDialogDescriptionLineHeight.sp,
                    fontWeight = FontWeight(LabComponents.AlertDialogDescriptionFontWeight.toInt()),
                    letterSpacing = LabComponents.AlertDialogDescriptionLetterSpacing.sp))
            }
            FlowRow(Modifier.fillMaxWidth(), maxItemsInEachRow = 2,
                horizontalArrangement = Arrangement.spacedBy(LabComponents.AlertDialogActionsGap.dp),
                verticalArrangement = Arrangement.spacedBy(LabComponents.AlertDialogActionsGap.dp)) {
                LabButton(confirmLabel, { if (!busy) onConfirm() }, Modifier.weight(1f),
                    intent = if (danger) LabIntent.Danger else LabIntent.Neutral,
                    kind = LabButtonKind.Fill, size = LabControlSize.Medium, loading = busy, enabled = !busy)
                LabButton(cancelLabel, { if (!busy) onCancel() }, Modifier.weight(1f).focusRequester(cancelFocus),
                    intent = LabIntent.Neutral, kind = LabButtonKind.Tinted,
                    size = LabControlSize.Medium, enabled = !busy)
            }
        }
    }
}

/** Attach the supplied modifier to the actual trigger so dismissal returns focus to that control. */
@Composable
public fun LabPopover(
    open: Boolean,
    title: String,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    size: LabOverlaySize = LabOverlaySize.M,
    placement: LabOverlayPlacement = LabOverlayPlacement.Bottom,
    material: LabMaterial = LabMaterial.Solid,
    anchor: @Composable (Modifier) -> Unit,
    content: @Composable ColumnScope.() -> Unit,
) {
    require(title.isNotBlank()) { "Popover requires an accessible title" }
    val colors = LocalLabTheme.current.colors
    val anchorFocus = remember { FocusRequester() }
    val panelFocus = remember { FocusRequester() }
    var wasOpen by remember { mutableStateOf(false) }
    val gap = with(LocalDensity.current) { LabTokens.Space2.dp.roundToPx() }
    val position = remember(placement, gap) { LabOverlayPosition(placement, gap) }
    LaunchedEffect(open) { if (!open && wasOpen) { withFrameNanos {}; anchorFocus.requestFocus() }; wasOpen = open }
    Box(modifier) {
        anchor(Modifier.focusRequester(anchorFocus).semantics { stateDescription = if (open) "Expanded" else "Collapsed" })
        if (open) Popup(position, onDismissRequest, properties = PopupProperties(focusable = true, dismissOnBackPress = true, dismissOnClickOutside = true)) {
            LaunchedEffect(Unit) { withFrameNanos {}; panelFocus.requestFocus() }
            val width = when (size) { LabOverlaySize.S -> LabTokens.SizeOverlay18; LabOverlaySize.M -> LabTokens.SizeOverlay22; LabOverlaySize.L -> LabTokens.SizeOverlay28 }.dp
            val padding = when (size) { LabOverlaySize.S -> LabTokens.Space2; LabOverlaySize.M -> LabTokens.Space4; LabOverlaySize.L -> LabTokens.Space6 }.dp
            LabSurface(LabMaterials.elevated, Modifier.widthIn(max = width).padding(LabTokens.Space2.dp)
                .onPreviewKeyEvent { if (it.type == KeyEventType.KeyDown && it.key == Key.Escape) { onDismissRequest(); true } else false }
                .focusRequester(panelFocus).focusable().semantics { paneTitle = title; isTraversalGroup = true },
                material, RoundedCornerShape(LabTokens.RadiusM.dp), LabShadows.overlay, 1.dp, colors["border-soft"]) {
                Column(Modifier.verticalScroll(rememberScrollState()).padding(padding), verticalArrangement = Arrangement.spacedBy(LabTokens.Space2.dp)) { content() }
            }
        }
    }
}

/** Noninteractive help. Hover and keyboard focus share a delayed, dismissible popup. */
@Composable
public fun LabTooltip(
    text: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    delayMillis: Long = 500,
    placement: LabOverlayPlacement = LabOverlayPlacement.Top,
    alignment: LabTooltipAlignment = LabTooltipAlignment.Center,
    type: LabTooltipType = LabTooltipType.Inverted,
    tail: LabTooltipTail = LabTooltipTail.Chevron,
    size: LabControlSize = LabControlSize.Medium,
    arrow: Boolean = true,
    content: @Composable (Modifier) -> Unit,
) {
    require(delayMillis >= 0) { "Tooltip delay must be non-negative" }
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val popupInteractions = remember { MutableInteractionSource() }
    val popupHovered by popupInteractions.collectIsHoveredAsState()
    var focused by remember { mutableStateOf(false) }
    var visible by remember { mutableStateOf(false) }
    var dismissed by remember { mutableStateOf(false) }
    val colors = LocalLabTheme.current.colors
    val metrics = when (size) {
        LabControlSize.Small -> LabComponents.TooltipS
        LabControlSize.Medium -> LabComponents.TooltipM
        LabControlSize.Large -> LabComponents.TooltipL
    }
    val surface = colors[when (type) {
        LabTooltipType.Neutral -> LabComponents.TooltipRolesNeutralSurface
        LabTooltipType.Inverted -> LabComponents.TooltipRolesInvertedSurface
        LabTooltipType.Accent -> LabComponents.TooltipRolesAccentSurface
    }]
    val label = colors[when (type) {
        LabTooltipType.Neutral -> LabComponents.TooltipRolesNeutralLabel
        LabTooltipType.Inverted -> LabComponents.TooltipRolesInvertedLabel
        LabTooltipType.Accent -> LabComponents.TooltipRolesAccentLabel
    }]
    val extent = if (!arrow) 0f else if (tail == LabTooltipTail.Bubble) LabComponents.TooltipTailBubbleDepth else LabComponents.TooltipTailChevronDepth
    val direction = LocalLayoutDirection.current
    val gap = with(LocalDensity.current) { LabComponents.TooltipGap.dp.roundToPx() }
    val arrowInset = with(LocalDensity.current) { (extent + LabComponents.TooltipTailPadding + LabComponents.TooltipTailWidth / 2).dp.roundToPx() }
    var tailPosition by remember { mutableStateOf(placement to IntOffset.Zero) }
    val position = remember(placement, alignment, gap, arrowInset) {
        LabOverlayPosition(placement, gap, alignment, arrowInset) { side, anchor -> tailPosition = side to anchor }
    }
    LaunchedEffect(hovered, popupHovered, focused, enabled, text, dismissed) {
        if (!hovered && !popupHovered && !focused) dismissed = false
        if (!enabled || text.isBlank() || dismissed) { visible = false; return@LaunchedEffect }
        if (!hovered && !popupHovered && !focused) { delay(100); visible = false; return@LaunchedEffect }
        delay(if (focused) 0 else delayMillis)
        visible = true
    }
    Box(modifier.hoverable(interactions, enabled).onPreviewKeyEvent {
        if (visible && it.type == KeyEventType.KeyDown && it.key == Key.Escape) { dismissed = true; visible = false; true } else false
    }) {
        content(Modifier.onFocusChanged { focused = it.hasFocus })
        if (visible) Popup(position, { dismissed = true; visible = false }, properties = PopupProperties(focusable = false)) {
            Box(Modifier.hoverable(popupInteractions).drawBehind {
                if (arrow) {
                    val unit = 1.dp.toPx()
                    val inset = extent * unit
                    val half = LabComponents.TooltipTailWidth * unit / 2
                    fun center(value: Int, length: Float): Float {
                        val bound = inset + LabComponents.TooltipTailPadding * unit + half
                        return if (bound * 2 > length) length / 2 else value.toFloat().coerceIn(bound, length - bound)
                    }
                    val (side, anchor) = tailPosition
                    val topOrBottom = side == LabOverlayPlacement.Top || side == LabOverlayPlacement.Bottom
                    val cross = if (topOrBottom) center(anchor.x, this.size.width) else center(anchor.y, this.size.height)
                    val pointsRight = (side == LabOverlayPlacement.Start) == (direction == LayoutDirection.Ltr)
                    withTransform({
                        when {
                            side == LabOverlayPlacement.Top -> translate(cross - half, this@drawBehind.size.height - inset)
                            side == LabOverlayPlacement.Bottom -> { translate(cross + half, inset); rotate(180f, Offset.Zero) }
                            pointsRight -> { translate(this@drawBehind.size.width - inset, cross + half); rotate(-90f, Offset.Zero) }
                            else -> { translate(inset, cross - half); rotate(90f, Offset.Zero) }
                        }
                        scale(unit, unit, Offset.Zero)
                        translate(if (tail == LabTooltipTail.Bubble) LabComponents.TooltipTailBubbleX else LabComponents.TooltipTailChevronX,
                            if (tail == LabTooltipTail.Bubble) LabComponents.TooltipTailBubbleY else LabComponents.TooltipTailChevronY)
                    }) { drawPath(if (tail == LabTooltipTail.Bubble) LabComponents.TooltipTailBubblePath else LabComponents.TooltipTailChevronPath, surface) }
                }
            }.padding(extent.dp)) {
                LabText(text, Modifier.widthIn(min = LabComponents.TooltipTailWidth.dp, max = metrics.maxWidth.dp)
                    .labShadow(RoundedCornerShape(LabComponents.TooltipRadius.dp), LabShadows.overlay)
                    .background(surface, RoundedCornerShape(LabComponents.TooltipRadius.dp))
                    .padding(metrics.padding.dp)
                    .semantics { liveRegion = LiveRegionMode.Polite; paneTitle = text },
                    LabType.body().withTypography(color = label, fontSize = metrics.fontSize.sp, lineHeight = metrics.lineHeight.sp,
                        fontWeight = FontWeight(LabComponents.TooltipBodyFontWeight.toInt()), letterSpacing = LabComponents.TooltipBodyLetterSpacing.sp))
            }
        }
    }
}
