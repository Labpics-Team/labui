package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.KeyboardActionHandler
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.flow.drop

/** Decimal editor with native IME state. Bounds apply on commit; stepping never exceeds them. */
@Composable
public fun LabNumberInput(
    state: TextFieldState, label: String,
    modifier: Modifier = Modifier,
    min: Double? = null, max: Double? = null, step: Double = 1.0,
    size: LabControlSize = LabControlSize.Medium,
    enabled: Boolean = true, readOnly: Boolean = false, required: Boolean = false,
    placeholder: String? = null, helper: String? = null, error: String? = null,
    allowMouseWheel: Boolean = false,
    increaseLabel: String = "Increase", decreaseLabel: String = "Decrease",
    invalidMessage: String = "Enter a valid number",
    onValueChange: ((String, Double?) -> Unit)? = null,
) {
    require(label.isNotBlank()) { "NumberInput needs an accessible label" }
    require(step.isFinite() && step > 0 && (min == null || min.isFinite()) && (max == null || max.isFinite()) && (min == null || max == null || min <= max)) {
        "NumberInput requires a finite positive step and ordered finite bounds"
    }
    var focused by remember { mutableStateOf(false) }
    var validation by remember { mutableStateOf<String?>(null) }
    val number = finiteNumber(state.text.toString())
    val editable = enabled && !readOnly
    val changed by rememberUpdatedState(onValueChange)
    LaunchedEffect(state) {
        snapshotFlow { state.text.toString() }.drop(1).collect { changed?.invoke(it, finiteNumber(it)); validation = null }
    }
    fun setNumber(value: Double) { state.edit { replace(0, length, numberText(value)); selection = androidx.compose.ui.text.TextRange(length) } }
    fun move(direction: Int, multiplier: Int = 1): Boolean {
        if (!editable) return false
        val next = steppedNumber(finiteNumber(state.text.toString()), direction, step, min, max, multiplier)
        if (numberText(next) == state.text.toString()) return false
        setNumber(next); return true
    }
    fun commit() {
        if (!editable) return
        val current = finiteNumber(state.text.toString())
        if (current == null) { validation = if (required || state.text.isNotEmpty()) invalidMessage else null; return }
        setNumber(current.coerceAtLeast(min ?: -Double.MAX_VALUE).coerceAtMost(max ?: Double.MAX_VALUE))
    }
    val density = LocalDensity.current
    val top = with(density) { LabComponents.InputLabelOverhang.sp.toDp() }
    Row(modifier, verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(LabComponents.InputHelperGap.dp)) {
        LabInput(state, label, Modifier.weight(1f), enabled = enabled, readOnly = readOnly,
            size = size, placeholder = placeholder, helper = helper, error = error ?: validation,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal, imeAction = ImeAction.Done),
            onKeyboardAction = KeyboardActionHandler { performDefaultAction -> commit(); performDefaultAction() },
            inputTransformation = InputTransformation {
                if (!numberDraftPattern.matches(asCharSequence())) revertAllChanges()
            },
            editorModifier = Modifier.onFocusChanged { focus ->
                if (focused && !focus.isFocused) commit()
                focused = focus.isFocused
            }.onPreviewKeyEvent { event ->
                if (event.type != KeyEventType.KeyDown || !editable || state.composition != null) false else when (event.key) {
                    Key.DirectionUp -> { move(1); true }
                    Key.DirectionDown -> { move(-1); true }
                    Key.PageUp -> { move(1, 10); true }
                    Key.PageDown -> { move(-1, 10); true }
                    Key.Enter -> { commit(); true }
                    else -> false
                }
            }.pointerInput(allowMouseWheel, editable, min, max, step) {
                if (allowMouseWheel && editable) awaitPointerEventScope {
                    while (true) {
                        val event = awaitPointerEvent()
                        if (event.type == PointerEventType.Scroll && focused) {
                            val delta = event.changes.sumOf { it.scrollDelta.y.toDouble() }
                            if (delta != 0.0) { move(if (delta < 0) 1 else -1); event.changes.forEach { it.consume() } }
                        }
                    }
                }
            }.semantics {
                if (editable) customActions = listOf(
                    CustomAccessibilityAction(increaseLabel) { move(1) },
                    CustomAccessibilityAction(decreaseLabel) { move(-1) },
                )
            })
        LabButton(decreaseLabel, { move(-1) }, Modifier.padding(top = top), intent = LabIntent.Neutral,
            kind = LabButtonKind.Border, size = size, enabled = editable && (number == null || min == null || number > min),
            iconOnly = true, icon = { NumberStepIcon(false, color, this.size) })
        LabButton(increaseLabel, { move(1) }, Modifier.padding(top = top), intent = LabIntent.Neutral,
            kind = LabButtonKind.Border, size = size, enabled = editable && (number == null || max == null || number < max),
            iconOnly = true, icon = { NumberStepIcon(true, color, this.size) })
    }
}

@Composable
private fun NumberStepIcon(plus: Boolean, color: androidx.compose.ui.graphics.Color, size: androidx.compose.ui.unit.Dp) {
    Canvas(Modifier.size(size)) {
        val inset = this.size.width * .2f
        drawLine(color, Offset(inset, this.size.height / 2), Offset(this.size.width - inset, this.size.height / 2), 1.5.dp.toPx())
        if (plus) drawLine(color, Offset(this.size.width / 2, inset), Offset(this.size.width / 2, this.size.height - inset), 1.5.dp.toPx())
    }
}
