package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.constrainWidth
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import pics.lab.motion.MotionTransition

@Immutable
public data class LabDockItem(public val value: String, public val label: String, public val destination: String? = null, public val disabled: Boolean = false)

@Immutable
public data class LabDockIconScope(public val size: Dp, public val itemSize: Dp, public val color: Color)

internal enum class DockItemState { Rest, Neighbor, Active }
internal fun dockItemState(index: Int, active: Int, disabled: Boolean = false): DockItemState =
    if (disabled || active < 0) DockItemState.Rest else if (index == active) DockItemState.Active else if (kotlin.math.abs(index - active) == 1) DockItemState.Neighbor else DockItemState.Rest

/** Navigation/commands with one supplied current value; image loading belongs to icon content. */
@Composable
public fun LabDock(
    items: List<LabDockItem>, label: String, onActivate: (LabDockItem) -> Unit,
    modifier: Modifier = Modifier, value: String? = null, enabled: Boolean = true,
    material: LabMaterial = LabMaterial.Solid,
    icon: (@Composable LabDockIconScope.(LabDockItem) -> Unit)? = null,
) {
    require(items.map { it.value }.distinct().size == items.size && items.all { it.value.isNotBlank() && it.label.isNotBlank() }) { "Dock items need unique values and accessible labels" }
    var hovered by remember { mutableStateOf<String?>(null) }
    var focused by remember { mutableStateOf<String?>(null) }
    val active = items.indexOfFirst { it.value == (hovered ?: focused) }
    Layout(modifier = modifier.horizontalScroll(rememberScrollState()).semantics { contentDescription = label }, content = {
        LabSurface(LabComponents.DockMaterial, Modifier, material, RoundedCornerShape(LabComponents.DockRadius.dp)) {}
        items.forEachIndexed { index, item -> key(item.value) {
            DockItem(item, dockItemState(index, active, !enabled || item.disabled), value == item.value, enabled && !item.disabled,
                onActivate = { onActivate(item) },
                onHover = { if (it) hovered = item.value else if (hovered == item.value) hovered = null },
                onFocus = { if (it) focused = item.value else if (focused == item.value) focused = null }, icon = icon)
        } }
    }) { measurables, constraints ->
        val height = LabComponents.DockHeight.dp.roundToPx()
        val padding = LabComponents.DockPadding.dp.roundToPx()
        val gap = LabComponents.DockGap.dp.roundToPx()
        val headroom = (LabComponents.DockItemStatesActiveSize - LabComponents.DockHeight + LabComponents.DockPadding).dp.roundToPx()
        val itemsMeasured = measurables.drop(1).map { it.measure(Constraints()) }
        val width = itemsMeasured.sumOf { it.width } + padding * 2 + gap * (itemsMeasured.size - 1).coerceAtLeast(0)
        val surface = measurables.first().measure(Constraints.fixed(width, height))
        layout(constraints.constrainWidth(width), constraints.constrainHeight(height + headroom)) {
            surface.placeRelative(0, headroom)
            var x = padding
            itemsMeasured.forEach { item -> item.placeRelative(x, headroom + height - padding - item.height); x += item.width + gap }
        }
    }
}

@Composable
private fun DockItem(item: LabDockItem, state: DockItemState, current: Boolean, enabled: Boolean,
    onActivate: () -> Unit, onHover: (Boolean) -> Unit, onFocus: (Boolean) -> Unit,
    icon: (@Composable LabDockIconScope.(LabDockItem) -> Unit)?) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val focused by interactions.collectIsFocusedAsState()
    val keyboard = LocalInputModeManager.current.inputMode == InputMode.Keyboard
    LaunchedEffect(hovered, enabled) { onHover(enabled && hovered) }
    LaunchedEffect(focused, enabled, keyboard) { onFocus(enabled && focused && keyboard) }
    DisposableEffect(Unit) { onDispose { onHover(false); onFocus(false) } }
    val motion = rememberLabMotion()
    val size = remember { motion.value(LabComponents.DockItemStatesRestSize, "dock.size") }
    val radius = remember { motion.value(LabComponents.DockItemStatesRestRadius, "dock.radius") }
    val iconSize = remember { motion.value(LabComponents.DockItemStatesRestIcon, "dock.icon") }
    LaunchedEffect(state) { motion.animate {
        to(size, when (state) { DockItemState.Rest -> LabComponents.DockItemStatesRestSize; DockItemState.Neighbor -> LabComponents.DockItemStatesNeighborSize; DockItemState.Active -> LabComponents.DockItemStatesActiveSize }, MotionTransition.Tween(LabTokens.MotionTransitionDurationMs.toInt()))
        to(radius, when (state) { DockItemState.Rest -> LabComponents.DockItemStatesRestRadius; DockItemState.Neighbor -> LabComponents.DockItemStatesNeighborRadius; DockItemState.Active -> LabComponents.DockItemStatesActiveRadius }, MotionTransition.Tween(LabTokens.MotionTransitionDurationMs.toInt()))
        to(iconSize, if (state == DockItemState.Active) LabComponents.DockItemStatesActiveIcon else LabComponents.DockItemStatesRestIcon, MotionTransition.Tween(LabTokens.MotionTransitionDurationMs.toInt()))
    } }
    val shape = RoundedCornerShape(radius.value.dp)
    val color = colors[if (enabled) LabComponents.DockRolesLabel else LabComponents.DockRolesDisabled]
    val light = colors[LabComponents.DockRolesSheen]
    val brush = Brush.verticalGradient(
        LabComponents.DockItemSheen0Position to light.copy(alpha = LabComponents.DockItemSheen0Alpha),
        LabComponents.DockItemSheen1Position to light.copy(alpha = LabComponents.DockItemSheen1Alpha),
        LabComponents.DockItemSheen2Position to light.copy(alpha = LabComponents.DockItemSheen2Alpha))
    Box(Modifier.size(size.value.dp).labShadow(shape, LabComponents.DockItemShadow)
        .drawWithContent {
            drawContent()
            if (current) drawCircle(colors[LabComponents.DockRolesCurrent], radius = 2.dp.toPx(), center = androidx.compose.ui.geometry.Offset(this.size.width / 2, this.size.height + 6.dp.toPx()))
        }.then(if (focused && keyboard) Modifier.border(2.dp, colors[LabComponents.DockRolesFocus], shape) else Modifier)
        .background(colors[LabComponents.DockRolesBackground], shape).background(brush, shape)
        .hoverable(interactions, enabled)
        .clickable(enabled = enabled, role = Role.Button, interactionSource = interactions, indication = null, onClick = onActivate)
        .semantics { contentDescription = item.label; selected = current }, contentAlignment = Alignment.Center) {
        val scope = LabDockIconScope(iconSize.value.dp, size.value.dp, color)
        Box(Modifier.clip(shape).clearAndSetSemantics {}) { if (icon != null) scope.icon(item) else LabText(item.label.take(1), style = LabType.body().withTypography(color = color)) }
    }
}
