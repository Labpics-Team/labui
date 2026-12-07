package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.KeyboardActionHandler
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupProperties
import kotlinx.coroutines.flow.drop

/** Search is an editor draft; supplied stable keys are the accepted selection. */
@Composable
public fun LabCombobox(
    value: List<String>, onValueChange: (List<String>) -> Unit,
    items: List<LabSelectItem>, label: String,
    modifier: Modifier = Modifier,
    multiple: Boolean = false,
    size: LabControlSize = LabControlSize.Medium,
    enabled: Boolean = true, readOnly: Boolean = false,
    placeholder: String? = null, helper: String? = null, error: String? = null,
    noResultsLabel: String = "No results", openLabel: String = "Show options",
    removeLabel: (String) -> String = { "Remove $it" },
    inputState: TextFieldState? = null,
    onInputValueChange: ((String) -> Unit)? = null,
    onOpenChange: ((Boolean) -> Unit)? = null,
) {
    require(items.map { it.value }.distinct().size == items.size && items.all { it.label.isNotBlank() }) { "Combobox options need unique keys and labels" }
    require(value.distinct().size == value.size && (multiple || value.size <= 1) && label.isNotBlank()) { "Combobox needs an accessible label and unique accepted keys" }
    val state = inputState ?: rememberTextFieldState()
    var expanded by remember { mutableStateOf(false) }
    var search by remember { mutableStateOf("") }
    var active by remember { mutableStateOf<String?>(null) }
    var silentText by remember { mutableStateOf<String?>(null) }
    var pending by remember { mutableStateOf<List<String>?>(null) }
    var width by remember { mutableStateOf(0) }
    var focused by remember { mutableStateOf(false) }
    val editable = enabled && !readOnly
    val currentEditable by rememberUpdatedState(editable)
    val inputChanged by rememberUpdatedState(onInputValueChange)
    val openChanged by rememberUpdatedState(onOpenChange)
    val inputFocus = remember { FocusRequester() }
    val colors = LocalLabTheme.current.colors
    val density = LocalDensity.current
    val visible = remember(items, search) {
        val query = search.trim().lowercase()
        if (query.isEmpty()) items else items.filter { query in it.label.lowercase() }
    }
    fun setOpen(open: Boolean) {
        val next = open && currentEditable
        if (next != expanded) { expanded = next; openChanged?.invoke(next) }
    }
    fun writeText(text: String) {
        if (state.text.toString() == text) return
        silentText = text
        state.edit { replace(0, length, text); selection = androidx.compose.ui.text.TextRange(length) }
    }
    LaunchedEffect(state) {
        snapshotFlow { state.text.toString() }.drop(1).collect { text ->
            val silent = silentText == text
            silentText = null
            if (!silent) {
                search = text
                inputChanged?.invoke(text)
                if (focused && currentEditable) setOpen(true)
            }
        }
    }
    LaunchedEffect(editable) { if (!editable) setOpen(false) }
    LaunchedEffect(value, items, expanded, multiple) {
        if (!expanded) {
            writeText(if (multiple) "" else value.joinToString(", ") { selected -> items.find { it.value == selected }?.label ?: selected })
            search = ""
        } else if (multiple && value == pending) { writeText(""); search = ""; pending = null }
    }
    LaunchedEffect(visible, expanded) {
        if (visible.none { it.value == active && !it.disabled })
            active = visible.firstOrNull { it.value in value && !it.disabled }?.value ?: visible.firstOrNull { !it.disabled }?.value
    }
    fun choose(item: LabSelectItem) {
        if (!editable || item.disabled) return
        val next = if (!multiple) listOf(item.value) else if (item.value in value) value.filter { it != item.value } else value + item.value
        pending = next
        if (next != value) onValueChange(next)
        if (!multiple) setOpen(false)
        inputFocus.requestFocus()
    }
    Box(modifier.onSizeChanged { width = it.width }) {
        LabInput(state, label, enabled = enabled, readOnly = readOnly, size = size,
            placeholder = placeholder, helper = helper, error = error,
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
            onKeyboardAction = KeyboardActionHandler { performDefaultAction ->
                val item = visible.find { it.value == active }
                if (expanded && item != null) choose(item) else performDefaultAction()
            },
            editorModifier = Modifier.focusRequester(inputFocus).onFocusChanged { next ->
                // BasicTextField owns its native editor below the decoration's
                // focus scope. ActiveParent still means that this field is editing.
                val entered = next.hasFocus && !focused
                focused = next.hasFocus
                if (entered && editable) setOpen(true)
                if (!next.hasFocus) setOpen(false)
            }.pointerInput(editable) {
                if (editable) awaitEachGesture { awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial); setOpen(true) }
            }.onPreviewKeyEvent { event ->
                if (event.type != KeyEventType.KeyDown || !editable || state.composition != null) false else when (event.key) {
                    Key.DirectionDown, Key.DirectionUp -> {
                        val direction = if (event.key == Key.DirectionDown) 1 else -1
                        active = nextComboboxValue(visible, if (expanded) active else null, direction)
                        setOpen(true); true
                    }
                    Key.MoveHome, Key.MoveEnd -> if (expanded) {
                        active = (if (event.key == Key.MoveHome) visible else visible.asReversed()).firstOrNull { !it.disabled }?.value; true
                    } else false
                    Key.Enter -> if (expanded) { visible.find { it.value == active }?.let(::choose); true } else false
                    Key.Escape -> if (expanded) { setOpen(false); true } else false
                    Key.Tab -> { setOpen(false); false }
                    else -> false
                }
            }.semantics {
                stateDescription = if (expanded) visible.find { it.value == active }?.label ?: noResultsLabel
                    else value.mapNotNull { selected -> items.find { it.value == selected }?.label }.joinToString(", ")
                if (editable) customActions = listOf(CustomAccessibilityAction(openLabel) { inputFocus.requestFocus(); setOpen(true); true })
            },
            prefixContent = if (!multiple || value.isEmpty()) null else ({
                FlowRow(horizontalArrangement = Arrangement.spacedBy(LabComponents.SelectMultipleGap.dp),
                    verticalArrangement = Arrangement.spacedBy(LabComponents.SelectMultipleGap.dp)) {
                    value.forEach { selected -> key(selected) {
                        val item = items.find { it.value == selected }
                        val title = item?.label ?: selected
                        LabChip(title, mode = LabChipMode.Remove, size = LabChipSize.Small, sharp = true,
                            enabled = editable && item?.disabled != true, accessibilityLabel = if (editable) removeLabel(title) else title,
                            onRemove = { onValueChange(value.filter { it != selected }) })
                    } }
                }
            }),
            trailing = { ComboboxChevron(expanded, colors[if (enabled) "label-secondary" else "label-quaternary"]) })
        if (expanded && editable && width > 0) {
            val gap = with(density) { 4.dp.roundToPx() }
            Popup(popupPositionProvider = remember(gap) { LabOverlayPosition(LabOverlayPlacement.Bottom, gap) },
                onDismissRequest = { setOpen(false) }, properties = PopupProperties(focusable = false, dismissOnClickOutside = true)) {
                LabSurface(LabComponents.ContextMenuMaterial, Modifier.width(with(density) { width.toDp() }).heightIn(max = 280.dp)
                    .semantics { paneTitle = label; collectionInfo = CollectionInfo(visible.size, 1) },
                    LabMaterial.Solid, RoundedCornerShape(LabComponents.ContextMenuRadius.dp), LabComponents.ContextMenuShadow,
                    LabComponents.ContextMenuStroke.dp, colors[LabComponents.ContextMenuRolesBorder]) {
                    Column(Modifier.verticalScroll(rememberScrollState()).padding(LabComponents.ContextMenuPadding.dp)) {
                        if (visible.isEmpty()) LabText(noResultsLabel, Modifier.padding(12.dp).semantics { liveRegion = LiveRegionMode.Polite }, style = LabType.body())
                        visible.forEach { item -> key(item.value) {
                            val interactions = remember { MutableInteractionSource() }
                            val bringIntoView = remember { BringIntoViewRequester() }
                            val hovered by interactions.collectIsHoveredAsState()
                            LaunchedEffect(hovered) { if (hovered && !item.disabled) active = item.value }
                            LaunchedEffect(active) { if (active == item.value) bringIntoView.bringIntoView() }
                            Row(Modifier.fillMaxWidth().heightIn(min = LabComponents.ContextMenuItemHeight.dp)
                                .bringIntoViewRequester(bringIntoView)
                                .focusProperties { canFocus = false }
                                .background(if (active == item.value) colors[LabComponents.ContextMenuRolesHighlight] else Color.Transparent,
                                    RoundedCornerShape(LabComponents.ContextMenuItemRadius.dp))
                                .selectable(selected = item.value in value, enabled = !item.disabled,
                                    role = if (multiple) Role.Checkbox else Role.RadioButton,
                                    interactionSource = interactions, indication = null) { choose(item) }
                                .padding(horizontal = LabComponents.ContextMenuItemPaddingX.dp, vertical = LabComponents.ContextMenuItemPaddingY.dp),
                                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LabComponents.ContextMenuItemLabelGap.dp)) {
                                LabText(item.label, Modifier.weight(1f), style = LabType.body().copy(color = colors[if (item.disabled) "label-quaternary" else "label-primary"]))
                                if (item.value in value) SelectionIndicator(ToggleableState.On, false, !item.disabled, LabIntent.Accent, LabSelectionSize.Tiny, false, false)
                            }
                        } }
                    }
                }
            }
        }
    }
}

@Composable
private fun ComboboxChevron(expanded: Boolean, color: Color) {
    Canvas(Modifier.size(LabComponents.SelectChevronViewBox.dp).clearAndSetSemantics {}) {
        withTransform({
            scale(size.width / LabComponents.SelectChevronViewBox, size.height / LabComponents.SelectChevronViewBox, pivot = androidx.compose.ui.geometry.Offset.Zero)
            if (expanded) rotate(180f, pivot = androidx.compose.ui.geometry.Offset(LabComponents.SelectChevronViewBox / 2, LabComponents.SelectChevronViewBox / 2))
            translate(LabComponents.SelectChevronX, LabComponents.SelectChevronY)
        }) { drawPath(LabComponents.SelectChevronPath, color) }
    }
}
