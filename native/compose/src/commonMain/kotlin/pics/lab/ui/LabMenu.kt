package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitLongPressOrCancellation
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.PointerType
import androidx.compose.ui.input.pointer.isSecondaryPressed
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties

public enum class LabMenuItemType { Action, Checkbox, Radio, Separator }

@Immutable
public data class LabMenuItem(
    public val value: String,
    public val label: String,
    public val disabled: Boolean = false,
    public val danger: Boolean = false,
    public val type: LabMenuItemType = LabMenuItemType.Action,
    public val checked: Boolean = false,
    public val separate: Boolean = false,
    public val shortcut: List<String> = emptyList(),
    public val children: List<LabMenuItem> = emptyList(),
    public val closeOnSelect: Boolean = type == LabMenuItemType.Action,
)

@Immutable
public data class LabMenuGroup(public val value: String, public val label: String, public val items: List<LabMenuItem>, public val disabled: Boolean = false)

internal fun requireMenuItems(items: List<LabMenuItem>) {
    val values = mutableSetOf<String>()
    fun visit(entries: List<LabMenuItem>) {
        entries.forEach { item ->
            if (item.type != LabMenuItemType.Separator) {
                require(item.value.isNotBlank() && values.add(item.value)) { "Menu command values must be non-empty and unique across the tree" }
                require(item.label.isNotBlank()) { "Menu commands need a visible label" }
                require(item.children.isEmpty() || item.type == LabMenuItemType.Action) { "A submenu cannot also be a checked option" }
                visit(item.children)
            }
        }
    }
    visit(items)
}

/** Command panel opened by a button. Option checked state belongs to the caller. */
@Composable
public fun LabMenu(
    items: List<LabMenuItem>, label: String, onSelect: (String) -> Unit,
    modifier: Modifier = Modifier, enabled: Boolean = true,
    onCheckedChange: (String, Boolean) -> Unit = { _, _ -> },
    material: LabMaterial = LabMaterial.Solid,
    leading: (@Composable (LabMenuItem) -> Unit)? = null,
) {
    requireMenuItems(items)
    var expanded by remember { mutableStateOf(false) }
    var size by remember { mutableStateOf(IntSize.Zero) }
    val focus = remember { FocusRequester() }
    var restore by remember { mutableStateOf(false) }
    val close = { expanded = false; restore = true }
    LaunchedEffect(expanded, enabled) {
        if (!enabled) expanded = false
        if (!expanded && restore && enabled) { focus.requestFocus(); restore = false }
    }
    Box(modifier) {
        LabButton(label, { expanded = !expanded }, Modifier.focusRequester(focus).onSizeChanged { size = it }
            .onPreviewKeyEvent { event ->
                if (enabled && event.type == KeyEventType.KeyDown && event.key in listOf(Key.DirectionDown, Key.DirectionUp)) { expanded = true; true } else false
            }.semantics { stateDescription = if (expanded) "Expanded" else "Collapsed" },
            intent = LabIntent.Neutral, kind = LabButtonKind.Border, enabled = enabled)
        if (expanded && enabled) MenuPopup(items, label, IntOffset(0, size.height), close, close,
            onSelect, onCheckedChange, material, leading)
    }
}

/** Object context: right click, touch long press, Shift+F10, or the accessibility action. */
@Composable
public fun LabContextMenu(
    items: List<LabMenuItem>, label: String, onSelect: (String) -> Unit,
    modifier: Modifier = Modifier, enabled: Boolean = true,
    onCheckedChange: (String, Boolean) -> Unit = { _, _ -> },
    material: LabMaterial = LabMaterial.Solid,
    openActionLabel: String = "Open actions",
    leading: (@Composable (LabMenuItem) -> Unit)? = null,
    content: @Composable () -> Unit,
) {
    requireMenuItems(items)
    var expanded by remember { mutableStateOf(false) }
    var point by remember { mutableStateOf(IntOffset.Zero) }
    var size by remember { mutableStateOf(IntSize.Zero) }
    val focus = remember { FocusRequester() }
    var restore by remember { mutableStateOf(false) }
    val close = { expanded = false; restore = true }
    val show: () -> Unit = { point = IntOffset(0, size.height); expanded = true }
    LaunchedEffect(expanded, enabled) {
        if (!enabled) expanded = false
        if (!expanded && restore && enabled) { focus.requestFocus(); restore = false }
    }
    Box(modifier.onSizeChanged { size = it }.focusRequester(focus)
        .onPreviewKeyEvent { event ->
            if (enabled && event.type == KeyEventType.KeyDown && event.key == Key.F10 && event.isShiftPressed) { show(); true } else false
        }.focusable(enabled).semantics {
            contentDescription = label
            if (enabled) customActions = listOf(CustomAccessibilityAction(openActionLabel) { show(); true })
        }.pointerInput(enabled) {
            if (enabled) awaitEachGesture {
                val down = awaitFirstDown(requireUnconsumed = false)
                if (down.type != PointerType.Mouse) {
                    val pressed = awaitLongPressOrCancellation(down.id)
                    if (pressed != null) {
                        point = IntOffset(pressed.position.x.toInt(), pressed.position.y.toInt()); expanded = true
                        pressed.consume(); waitForUpOrCancellation()?.consume()
                    }
                }
            }
        }.pointerInput(enabled) {
            if (enabled) awaitPointerEventScope {
                while (true) {
                    val event = awaitPointerEvent()
                    if (event.type == PointerEventType.Press && event.buttons.isSecondaryPressed) {
                        val position = event.changes.first().position
                        point = IntOffset(position.x.toInt(), position.y.toInt()); expanded = true
                        event.changes.forEach { it.consume() }
                    }
                }
            }
        }) {
        content()
        if (expanded && enabled) MenuPopup(items, label, point, close, close, onSelect, onCheckedChange, material, leading)
    }
}

/** Application command groups. One focus stop; arrows move between groups. */
@Composable
public fun LabMenubar(
    menus: List<LabMenuGroup>, label: String, onSelect: (String) -> Unit,
    modifier: Modifier = Modifier, enabled: Boolean = true,
    onCheckedChange: (String, Boolean) -> Unit = { _, _ -> },
    material: LabMaterial = LabMaterial.Solid,
    leading: (@Composable (LabMenuItem) -> Unit)? = null,
) {
    require(menus.map { it.value }.distinct().size == menus.size && menus.all { it.value.isNotBlank() && it.label.isNotBlank() }) { "Menubar groups need unique values and visible labels" }
    menus.forEach { requireMenuItems(it.items) }
    val colors = LocalLabTheme.current.colors
    val available = menus.filterNot { it.disabled }
    var active by remember { mutableStateOf<String?>(null) }
    var focused by remember { mutableStateOf<String?>(null) }
    var requestFocus by remember { mutableStateOf(false) }
    val currentFocus = focused?.takeIf { value -> available.any { it.value == value } } ?: available.firstOrNull()?.value
    val requesters = remember(menus.map { it.value }) { menus.associate { it.value to FocusRequester() } }
    LaunchedEffect(currentFocus, requestFocus) { if (requestFocus) { currentFocus?.let { requesters[it]?.requestFocus() }; requestFocus = false } }
    fun move(value: String, step: Int, open: Boolean = active != null) {
        if (available.isEmpty()) return
        val index = available.indexOfFirst { it.value == value }.coerceAtLeast(0)
        val next = available[(index + step + available.size) % available.size].value
        focused = next; requestFocus = true
        if (open) active = next
    }
    Box(modifier.horizontalScroll(rememberScrollState()).semantics { contentDescription = label }) {
        LabSurface(LabComponents.MenubarMaterial, Modifier, material, RoundedCornerShape(LabComponents.MenubarRadius.dp)) {
            Row(Modifier.padding(LabComponents.MenubarPadding.dp)) {
                menus.forEach { group -> key(group.value) {
                    var size by remember { mutableStateOf(IntSize.Zero) }
                    val selected = enabled && !group.disabled && active == group.value
                    val interactions = remember { MutableInteractionSource() }
                    val hovered by interactions.collectIsHoveredAsState()
                    val radius = if (selected) LabComponents.MenubarItemActiveRadius else LabComponents.MenubarItemRadius
                    val fill = colors[if (selected) LabComponents.MenubarRolesActive else LabComponents.MenubarRolesHover]
                    val textColor = colors[when { !enabled || group.disabled -> LabComponents.MenubarRolesDisabled; selected -> LabComponents.MenubarRolesActiveLabel; else -> LabComponents.MenubarRolesLabel }]
                    val style = LabType.body().withTypography(fontSize = LabComponents.MenubarItemFontSize.sp, lineHeight = LabComponents.MenubarItemLineHeight.sp,
                        fontWeight = FontWeight(LabComponents.MenubarItemFontWeight.toInt()), letterSpacing = LabComponents.MenubarItemLetterSpacing.sp, color = textColor)
                    LaunchedEffect(hovered) { if (hovered && active != null && enabled && !group.disabled) { focused = group.value; active = group.value } }
                    Box {
                        Box(Modifier.onSizeChanged { size = it }.focusRequester(requesters.getValue(group.value))
                            .focusProperties { canFocus = enabled && !group.disabled && group.value == currentFocus }
                            .onPreviewKeyEvent { event ->
                                if (event.type != KeyEventType.KeyDown || !enabled || group.disabled) false
                                else when (event.key) {
                                    Key.DirectionLeft -> { move(group.value, -1); true }
                                    Key.DirectionRight -> { move(group.value, 1); true }
                                    Key.DirectionDown, Key.DirectionUp -> { active = group.value; true }
                                    Key.MoveHome -> { focused = available.firstOrNull()?.value; requestFocus = true; true }
                                    Key.MoveEnd -> { focused = available.lastOrNull()?.value; requestFocus = true; true }
                                    else -> false
                                }
                            }.background(if (selected || hovered) fill else Color.Transparent, RoundedCornerShape(radius.dp))
                            .hoverable(interactions, enabled && !group.disabled)
                            .clickable(enabled = enabled && !group.disabled, interactionSource = interactions, indication = null, role = Role.Button) {
                                focused = group.value; requestFocus = true; active = if (selected) null else group.value
                            }.semantics { stateDescription = if (selected) "Expanded" else "Collapsed" }
                            .defaultMinSize(minHeight = LabComponents.MenubarItemHeight.dp)
                            .padding(horizontal = LabComponents.MenubarItemPaddingX.dp, vertical = LabComponents.MenubarItemPaddingY.dp), contentAlignment = Alignment.Center) { LabText(group.label, style = style) }
                        if (selected) MenuPopup(group.items, group.label, IntOffset(0, size.height),
                            { active = null; focused = group.value; requestFocus = true }, { active = null; focused = group.value; requestFocus = true },
                            onSelect, onCheckedChange, material, leading, onHorizontal = { move(group.value, it, true) })
                    }
                } }
            }
        }
    }
}

private class MenuPosition(private val offset: IntOffset, private val submenu: Boolean) : PopupPositionProvider {
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize): IntOffset {
        val start = anchorBounds.left + offset.x
        val alternative = if (submenu) anchorBounds.left - popupContentSize.width else anchorBounds.right - popupContentSize.width
        val x = if (start + popupContentSize.width > windowSize.width) alternative else start
        return IntOffset(x.coerceIn(0, (windowSize.width - popupContentSize.width).coerceAtLeast(0)),
            (anchorBounds.top + offset.y).coerceIn(0, (windowSize.height - popupContentSize.height).coerceAtLeast(0)))
    }
}

@Composable
private fun MenuPopup(
    items: List<LabMenuItem>, label: String, offset: IntOffset, close: () -> Unit, closeAll: () -> Unit,
    onSelect: (String) -> Unit, onCheckedChange: (String, Boolean) -> Unit, material: LabMaterial,
    leading: (@Composable (LabMenuItem) -> Unit)?, submenu: Boolean = false, onHorizontal: ((Int) -> Unit)? = null,
) {
    val colors = LocalLabTheme.current.colors
    val available = items.filter { !it.disabled && it.type != LabMenuItemType.Separator }
    val requesters = remember(available.map { it.value }) { available.associate { it.value to FocusRequester() } }
    var active by remember { mutableStateOf(available.firstOrNull()?.value) }
    var child by remember { mutableStateOf<String?>(null) }
    val density = LocalDensity.current
    val gap = with(density) { LabComponents.MenubarPanelGap.dp.roundToPx() }
    LaunchedEffect(active, available.map { it.value }) {
        val target = active?.takeIf { requesters.containsKey(it) } ?: available.firstOrNull()?.value
        active = target; target?.let { requesters[it]?.requestFocus() }
    }
    Popup(popupPositionProvider = remember(offset, submenu) { MenuPosition(offset + IntOffset(0, if (submenu) 0 else gap), submenu) },
        onDismissRequest = close, properties = PopupProperties(focusable = true)) {
        LabSurface(LabComponents.ContextMenuMaterial, Modifier.width(LabComponents.ContextMenuWidth.dp)
            .heightIn(max = 480.dp).semantics { paneTitle = label }, material,
            RoundedCornerShape(LabComponents.ContextMenuRadius.dp), LabComponents.ContextMenuShadow,
            LabComponents.ContextMenuStroke.dp, colors[LabComponents.ContextMenuRolesBorder]) {
            Column(Modifier.verticalScroll(rememberScrollState()).padding(LabComponents.ContextMenuPadding.dp).onPreviewKeyEvent { event ->
                if (event.type != KeyEventType.KeyDown) false
                else when (event.key) {
                    Key.Escape -> { close(); true }
                    Key.Tab -> { closeAll(); false }
                    Key.DirectionLeft -> { if (submenu) close() else onHorizontal?.invoke(-1); submenu || onHorizontal != null }
                    Key.DirectionRight -> {
                        val item = available.find { it.value == active }
                        if (!item?.children.isNullOrEmpty()) child = item?.value else onHorizontal?.invoke(1)
                        !item?.children.isNullOrEmpty() || onHorizontal != null
                    }
                    Key.DirectionDown, Key.DirectionUp, Key.MoveHome, Key.MoveEnd -> {
                        if (available.isNotEmpty()) {
                            val index = available.indexOfFirst { it.value == active }.coerceAtLeast(0)
                            active = when (event.key) {
                                Key.MoveHome -> available.first().value
                                Key.MoveEnd -> available.last().value
                                else -> available[(index + (if (event.key == Key.DirectionDown) 1 else -1) + available.size) % available.size].value
                            }
                        }; true
                    }
                    else -> false
                }
            }) {
                items.forEachIndexed { index, item -> key(if (item.type == LabMenuItemType.Separator) "separator-$index" else item.value) {
                    if (item.type == LabMenuItemType.Separator) MenuSeparator()
                    else MenuRow(item, active == item.value, child == item.value, requesters[item.value], material, leading,
                        onFocus = { active = item.value }, onChildChange = { child = if (it) item.value else null },
                        closeAll = closeAll, onSelect = onSelect, onCheckedChange = onCheckedChange, gap = gap)
                    if (item.separate) MenuSeparator()
                } }
            }
        }
    }
}

@Composable
private fun MenuRow(
    item: LabMenuItem, active: Boolean, childOpen: Boolean, focus: FocusRequester?, material: LabMaterial,
    leading: (@Composable (LabMenuItem) -> Unit)?, onFocus: () -> Unit, onChildChange: (Boolean) -> Unit,
    closeAll: () -> Unit, onSelect: (String) -> Unit, onCheckedChange: (String, Boolean) -> Unit, gap: Int,
) {
    val colors = LocalLabTheme.current.colors
    var rowSize by remember { mutableStateOf(IntSize.Zero) }
    val interactions = remember { MutableInteractionSource() }
    val hovered by interactions.collectIsHoveredAsState()
    val color = colors[when { item.disabled -> LabComponents.ContextMenuRolesDisabled; item.danger -> LabComponents.ContextMenuRolesDanger; else -> LabComponents.ContextMenuRolesLabel }]
    val style = LabType.body().withTypography(fontSize = LabComponents.ContextMenuItemFontSize.sp, lineHeight = LabComponents.ContextMenuItemLineHeight.sp,
        fontWeight = FontWeight(LabComponents.ContextMenuItemFontWeight.toInt()), letterSpacing = LabComponents.ContextMenuItemLetterSpacing.sp, color = color)
    LaunchedEffect(hovered) { if (hovered && !item.disabled) { onFocus(); onChildChange(item.children.isNotEmpty()) } }
    val activate: () -> Unit = {
        if (item.children.isNotEmpty()) onChildChange(true)
        else {
            if (item.type == LabMenuItemType.Checkbox || item.type == LabMenuItemType.Radio)
                onCheckedChange(item.value, item.type == LabMenuItemType.Radio || !item.checked)
            onSelect(item.value)
            if (item.closeOnSelect) closeAll()
        }
    }
    Box(Modifier.padding(top = LabComponents.ContextMenuItemTop.dp)) {
        val action = when (item.type) {
            LabMenuItemType.Checkbox -> Modifier.toggleable(item.checked, enabled = !item.disabled, role = Role.Checkbox, interactionSource = interactions, indication = null) { activate() }
            LabMenuItemType.Radio -> Modifier.selectable(item.checked, enabled = !item.disabled, role = Role.RadioButton, interactionSource = interactions, indication = null, onClick = activate)
            else -> Modifier.clickable(enabled = !item.disabled, role = Role.Button, interactionSource = interactions, indication = null, onClick = activate)
        }
        Row(Modifier.fillMaxWidth().onSizeChanged { rowSize = it }
            .then(focus?.let { Modifier.focusRequester(it) } ?: Modifier)
            .onFocusChanged { if (it.isFocused) onFocus() }
            .background(if (active || hovered || childOpen) colors[LabComponents.ContextMenuRolesHighlight] else Color.Transparent,
                RoundedCornerShape(LabComponents.ContextMenuItemRadius.dp))
            .hoverable(interactions, !item.disabled).then(action)
            .defaultMinSize(minHeight = LabComponents.ContextMenuItemHeight.dp)
            .padding(horizontal = LabComponents.ContextMenuItemPaddingX.dp, vertical = LabComponents.ContextMenuItemPaddingY.dp),
            horizontalArrangement = Arrangement.spacedBy(LabComponents.ContextMenuItemGap.dp), verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(LabComponents.ContextMenuItemLabelGap.dp), verticalAlignment = Alignment.CenterVertically) {
                if (item.type == LabMenuItemType.Checkbox || item.type == LabMenuItemType.Radio) MenuOptionMark(item, color)
                else if (leading != null) Box(Modifier.size(LabComponents.ContextMenuItemIcon.dp).clearAndSetSemantics {}) { leading(item) }
                LabText(item.label, style = style)
            }
            if (item.shortcut.isNotEmpty()) LabKbd(item.shortcut, Modifier.clearAndSetSemantics {}, LabKbdSize.Large)
            if (item.children.isNotEmpty()) Canvas(Modifier.size(LabComponents.ContextMenuItemIcon.dp).clearAndSetSemantics {}) {
                val path = Path().apply { moveTo(size.width * .375f, size.height * .25f); lineTo(size.width * .625f, size.height * .5f); lineTo(size.width * .375f, size.height * .75f) }
                drawPath(path, color, style = Stroke(1.5.dp.toPx()))
            }
        }
        if (childOpen && !item.disabled && item.children.isNotEmpty()) MenuPopup(item.children, item.label,
            IntOffset(rowSize.width + gap, 0), { onChildChange(false); focus?.requestFocus() }, closeAll,
            onSelect, onCheckedChange, material, leading, submenu = true)
    }
}

@Composable
private fun MenuSeparator() {
    Box(Modifier.padding(top = LabComponents.ContextMenuItemTop.dp).fillMaxWidth().height(LabComponents.ContextMenuStroke.dp)
        .background(LocalLabTheme.current.colors[LabComponents.ContextMenuRolesBorder]).clearAndSetSemantics {})
}

@Composable
private fun MenuOptionMark(item: LabMenuItem, color: Color) {
    Canvas(Modifier.size(LabComponents.ContextMenuItemIcon.dp).clearAndSetSemantics {}) {
        val stroke = 1.dp.toPx()
        if (item.type == LabMenuItemType.Radio) {
            drawCircle(color, radius = size.width / 2 - stroke, style = Stroke(stroke))
            if (item.checked) drawCircle(color, radius = size.width * .25f)
        } else {
            drawRoundRect(color, topLeft = Offset(stroke / 2, stroke / 2), size = androidx.compose.ui.geometry.Size(size.width - stroke, size.height - stroke),
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(4.dp.toPx()), style = Stroke(stroke))
            if (item.checked) drawPath(Path().apply { moveTo(size.width * .2f, size.height * .5f); lineTo(size.width * .4f, size.height * .7f); lineTo(size.width * .8f, size.height * .3f) }, color, style = Stroke(1.5.dp.toPx()))
        }
    }
}
