package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitHorizontalTouchSlopOrCancellation
import androidx.compose.foundation.gestures.horizontalDrag
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.text.font.FontWeight

public enum class LabDragButtonState { Idle, Loading, Success, Error }
public enum class LabDragConfirmSource { Drag, Activation }

/** Click/keyboard is the non-drag alternative. Only the application reports
 * success after its operation; gestures never manufacture completion. */
@Composable
public fun LabDragButton(
    onConfirm: (LabDragConfirmSource) -> Unit,
    modifier: Modifier = Modifier,
    state: LabDragButtonState = LabDragButtonState.Idle,
    enabled: Boolean = true,
    label: String = "Перетащите для подтверждения",
    confirmLabel: String = "Подтвердить",
    successLabel: String = "Готово",
    errorLabel: String = "Повторить",
    loadingLabel: String = "Выполняется",
) {
    val colors = LocalLabTheme.current.colors
    val density = LocalDensity.current
    val direction = if (LocalLayoutDirection.current == LayoutDirection.Rtl) -1f else 1f
    var travel by remember { mutableFloatStateOf(0f) }
    var offset by remember { mutableFloatStateOf(0f) }
    val latestConfirm by rememberUpdatedState(onConfirm)
    val focus = remember { FocusRequester() }
    var dragging by remember { mutableStateOf(false) }
    var cancelled by remember { mutableStateOf(false) }
    val active = enabled && (state == LabDragButtonState.Idle || state == LabDragButtonState.Error)
    val latestActive by rememberUpdatedState(active)
    val idle = state == LabDragButtonState.Idle
    val caption = when (state) {
        LabDragButtonState.Idle -> confirmLabel
        LabDragButtonState.Loading -> loadingLabel
        LabDragButtonState.Success -> successLabel
        LabDragButtonState.Error -> errorLabel
    }
    LaunchedEffect(state, enabled) { offset = 0f }
    Box(modifier.fillMaxWidth().height(LabComponents.DragButtonHeight.dp)
        .onSizeChanged { travel = (it.width - with(density) { (LabComponents.DragButtonHandle + 2 * LabComponents.DragButtonPadding).dp.toPx() }).coerceAtLeast(0f) }
        .background(colors[LabComponents.DragButtonRolesTrack], RoundedCornerShape(LabComponents.DragButtonRadius.dp))
        .onPreviewKeyEvent { event ->
            if (dragging && event.type == KeyEventType.KeyDown && event.key == Key.Escape) {
                cancelled = true; offset = 0f; true
            } else false
        }
        .pointerInput(active, idle, travel, direction) {
            if (active && idle && travel > 0f) awaitEachGesture {
                val down = awaitFirstDown(requireUnconsumed = false)
                val padding = LabComponents.DragButtonPadding.dp.toPx()
                val handle = LabComponents.DragButtonHandle.dp.toPx()
                val left = if (direction > 0f) padding else size.width - padding - handle
                if (down.position.x !in left..(left + handle) || down.position.y !in padding..(padding + handle)) return@awaitEachGesture
                cancelled = false
                try {
                    val start = awaitHorizontalTouchSlopOrCancellation(down.id) { change, _ ->
                        change.consume()
                        // The stationary track owns coordinates. Include movement before touch
                        // slop, so reaching its end really reaches the end of the handle travel.
                        offset = ((change.position.x - down.position.x) * direction).coerceIn(0f, travel)
                    }
                    if (start != null) {
                        dragging = true
                        focus.requestFocus()
                        val ended = horizontalDrag(start.id) { change ->
                            change.consume()
                            if (!cancelled) offset = ((change.position.x - down.position.x) * direction).coerceIn(0f, travel)
                        }
                        val complete = ended && !cancelled && latestActive && offset >= travel - LabComponents.DragButtonCompletionTolerance.dp.toPx()
                        if (complete) latestConfirm(LabDragConfirmSource.Drag)
                    }
                } finally { offset = 0f; dragging = false }
            }
        }
        .padding(LabComponents.DragButtonPadding.dp)) {
        if (idle) LabText(label, Modifier.align(Alignment.Center)
            .padding(horizontal = LabComponents.DragButtonHandle.dp)
            .alpha(if (travel > 0f) 1f - offset / travel else 1f).clearAndSetSemantics {},
            maxLines = 1, style = LabType.body().withTypography(
                color = colors[LabComponents.DragButtonRolesLabel],
                fontSize = LabComponents.DragButtonLabelFontSize.sp,
                lineHeight = LabComponents.DragButtonLabelLineHeight.sp,
                fontWeight = FontWeight(LabComponents.DragButtonLabelFontWeight.toInt()),
                letterSpacing = LabComponents.DragButtonLabelLetterSpacing.sp))
        val width = if (idle) Modifier.width(LabComponents.DragButtonHandle.dp) else Modifier.fillMaxWidth()
        LabButton(text = caption, onClick = { if (active) latestConfirm(LabDragConfirmSource.Activation) },
            modifier = width.align(Alignment.CenterStart).focusRequester(focus).graphicsLayer { translationX = direction * offset }
                .semantics { liveRegion = LiveRegionMode.Polite; stateDescription = caption },
            intent = if (state == LabDragButtonState.Error) LabIntent.Danger else LabIntent.Accent,
            enabled = active || state == LabDragButtonState.Loading,
            loading = state == LabDragButtonState.Loading, loadingDescription = loadingLabel,
            iconOnly = idle,
            icon = if (idle) ({
                Canvas(Modifier.size(size)) {
                    val widthPx = this.size.width
                    val unit = widthPx / LabComponents.DragButtonChevronViewBox
                    withTransform({
                        if (direction < 0f) { translate(widthPx); scale(-1f, 1f, Offset.Zero) }
                        scale(unit, unit, Offset.Zero)
                        translate(LabComponents.DragButtonChevronX, LabComponents.DragButtonChevronY)
                    }) { drawPath(LabComponents.DragButtonChevronPath, color) }
                }
            }) else null,
        )
    }
}
