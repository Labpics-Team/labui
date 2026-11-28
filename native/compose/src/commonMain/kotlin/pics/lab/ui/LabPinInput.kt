package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicSecureTextField
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.flow.drop

/** One native editor supplies IME, paste and OTP autofill; authored cells are its visual decoration. */
@Composable
public fun LabPinInput(
    state: TextFieldState, label: String,
    modifier: Modifier = Modifier,
    count: Int = 4, valueType: LabPinValueType = LabPinValueType.Numeric,
    mask: Boolean = true, otp: Boolean = false,
    enabled: Boolean = true, readOnly: Boolean = false,
    helper: String? = null, error: String? = null,
    onValueChange: ((String) -> Unit)? = null,
    onValueComplete: ((String) -> Unit)? = null,
) {
    require(count > 0 && label.isNotBlank()) { "PinInput needs a positive cell count and an accessible label" }
    require(pinText(state.text, count, valueType) == state.text.toString()) { "Programmatic PinInput state must fit the cell count and character set" }
    val colors = LocalLabTheme.current.colors
    val focus = remember { FocusRequester() }
    val focusManager = LocalFocusManager.current
    var focused by remember { mutableStateOf(false) }
    val changed by rememberUpdatedState(onValueChange)
    val completed by rememberUpdatedState(onValueComplete)
    LaunchedEffect(state, count) {
        var previous = state.text.toString()
        snapshotFlow { state.text.toString() to (state.composition == null) }.drop(1).collect { (text, committed) ->
            if (text != previous) changed?.invoke(text)
            previous = text
            if (committed && text.length == count) completed?.invoke(text)
        }
    }
    val transformation = remember(count, valueType) {
        InputTransformation {
            val filtered = pinText(asCharSequence(), count, valueType)
            if (filtered != asCharSequence().toString()) replace(0, length, filtered)
        }
    }
    val decorator = TextFieldDecorator { innerTextField ->
        Box {
            // Keep the native editing node mounted once. Decorative cells supply
            // their own selection geometry while the input retains all semantics.
            Box(Modifier.matchParentSize().alpha(0f)) { innerTextField() }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(LabComponents.PinInputGap.dp)) {
                repeat(count) { index ->
                    val interactions = remember { MutableInteractionSource() }
                    val hovered by interactions.collectIsHoveredAsState()
                    val char = state.text.getOrNull(index)
                    val active = focused && index == state.selection.start.coerceAtMost(count - 1)
                    val shape = RoundedCornerShape(LabComponents.PinInputCellRadius.dp)
                    val border = colors[when {
                        !enabled -> LabComponents.PinInputRolesBorder
                        error != null -> LabComponents.PinInputRolesDanger
                        char != null || active -> LabComponents.PinInputRolesActive
                        else -> LabComponents.PinInputRolesBorder
                    }]
                    val labelColor = colors[if (enabled) LabComponents.PinInputRolesLabel else LabComponents.PinInputRolesDisabled]
                    Box(Modifier.weight(1f).height(LabComponents.PinInputCellHeight.dp)
                        .background(colors[LabComponents.PinInputRolesBackground], shape)
                        .then(if (enabled && hovered) Modifier.background(colors[LabComponents.PinInputRolesHover], shape) else Modifier)
                        .border(LabComponents.PinInputCellStroke.dp, border, shape)
                        .then(if (active) Modifier.labOutsideStroke(shape, LabTokens.FocusRingWidth.dp,
                            colors[LabComponents.PinInputRolesFocus]) else Modifier)
                        .hoverable(interactions, enabled = enabled)
                        .pointerInput(enabled, readOnly, state) {
                            if (enabled) detectTapGestures {
                                focus.requestFocus()
                                state.edit { selection = if (index < length) TextRange(index, index + 1) else TextRange(length) }
                            }
                        }.clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
                        if (char != null) {
                            if (mask) Canvas(Modifier.size(LabComponents.PinInputCellDot.dp)) { drawCircle(labelColor) }
                            else LabText(char.toString(), style = LabType.body().copy(color = labelColor))
                        }
                    }
                }
            }
        }
    }
    val inputModifier = Modifier.fillMaxWidth().focusRequester(focus).onFocusChanged { focused = it.isFocused }
        .onPreviewKeyEvent { event ->
            if (event.type == KeyEventType.KeyDown && event.key == Key.Tab) {
                focusManager.moveFocus(if (event.isShiftPressed) FocusDirection.Previous else FocusDirection.Next); true
            } else false
        }.semantics {
            contentDescription = label
            if (error != null) error(error)
            if (otp) contentType = ContentType.SmsOtpCode
        }
    val keyboard = KeyboardOptions(keyboardType = when {
        valueType == LabPinValueType.Numeric && mask -> KeyboardType.NumberPassword
        valueType == LabPinValueType.Numeric -> KeyboardType.Number
        else -> KeyboardType.Ascii
    }, imeAction = ImeAction.Done, autoCorrectEnabled = false)
    Column(modifier.widthIn(max = (LabComponents.PinInputCellWidth * count + LabComponents.PinInputGap * (count - 1)).dp),
        verticalArrangement = Arrangement.spacedBy(LabComponents.InputHelperGap.dp)) {
        LabText(label, Modifier.clearAndSetSemantics {}, style = LabType.caption())
        if (mask) BasicSecureTextField(state, inputModifier, enabled = enabled, readOnly = readOnly,
            inputTransformation = transformation, keyboardOptions = keyboard,
            textStyle = LabType.body().copy(color = Color.Transparent), cursorBrush = SolidColor(Color.Transparent),
            decorator = decorator, textObfuscationMode = TextObfuscationMode.Hidden)
        else BasicTextField(state, inputModifier, enabled = enabled, readOnly = readOnly,
            inputTransformation = transformation, keyboardOptions = keyboard,
            textStyle = LabType.body().copy(color = Color.Transparent), cursorBrush = SolidColor(Color.Transparent),
            lineLimits = TextFieldLineLimits.SingleLine, decorator = decorator)
        (error ?: helper)?.let { explanation ->
            LabText(explanation, Modifier.semantics { if (error != null) liveRegion = LiveRegionMode.Polite },
                style = LabType.caption().copy(color = colors[if (error != null) "label-danger" else "label-secondary"]))
        }
    }
}
