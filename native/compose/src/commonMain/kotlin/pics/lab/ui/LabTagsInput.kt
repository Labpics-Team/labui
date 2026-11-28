package pics.lab.ui

import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitLongPressOrCancellation
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.KeyboardActionHandler
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.flow.drop

private data class PendingTagsRequest(val values: List<String>, val editor: TextFieldState, val draft: String?)

/** Accepted tags are controlled; the query is an IME-safe draft and clears only after acceptance. */
@Composable
public fun LabTagsInput(
    value: List<String>, onValueChange: (List<String>) -> Unit, label: String,
    modifier: Modifier = Modifier,
    max: Int? = null, delimiter: String = ",", allowDuplicates: Boolean = false,
    editable: Boolean = true, addOnPaste: Boolean = false,
    size: LabControlSize = LabControlSize.Medium,
    enabled: Boolean = true, readOnly: Boolean = false,
    placeholder: String = "Add a tag…", helper: String? = null, error: String? = null,
    inputState: TextFieldState? = null,
    removeLabel: (String) -> String = { "Remove $it" }, editLabel: (String) -> String = { "Edit $it" },
    rejectionMessage: (LabTagsRejection) -> String = { reason ->
        when (reason) { LabTagsRejection.Duplicate -> "This tag already exists"; LabTagsRejection.Maximum -> "The maximum number of tags has been reached" }
    },
    onInputValueChange: ((String) -> Unit)? = null,
    onInvalid: ((LabTagsRejection) -> Unit)? = null,
) {
    require(delimiter.isNotEmpty() && label.isNotBlank() && (max == null || max >= 0) && value.all(String::isNotBlank)) {
        "TagsInput needs a label, a delimiter, non-empty tags and a non-negative maximum"
    }
    require(allowDuplicates || value.distinct().size == value.size) { "TagsInput accepts duplicate tags only when allowDuplicates is enabled" }
    val state = inputState ?: rememberTextFieldState()
    val inputFocus = remember { FocusRequester() }
    val chipFocus = remember(value.size) { List(value.size) { FocusRequester() } }
    val writable = enabled && !readOnly
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    var editing by remember { mutableStateOf<Int?>(null) }
    var original by remember { mutableStateOf<String?>(null) }
    var validation by remember { mutableStateOf<String?>(null) }
    var pending by remember { mutableStateOf<PendingTagsRequest?>(null) }
    var lastAccepted by remember { mutableStateOf(value) }
    var silentText by remember { mutableStateOf<String?>(null) }
    val inputChanged by rememberUpdatedState(onInputValueChange)
    val bulkPaste by rememberUpdatedState(addOnPaste)
    val separator by rememberUpdatedState(delimiter)
    val canWrite by rememberUpdatedState(writable)
    fun writeText(text: String, select: Boolean = false) {
        if (text != state.text.toString()) silentText = text
        state.edit { replace(0, length, text); selection = if (select) TextRange(0, length) else TextRange(length) }
    }
    fun finishDraft() { writeText(""); editing = null; original = null; validation = null }
    fun request(next: List<String>, clearDraft: Boolean) {
        if (!writable) return
        if (next == value) { pending = null; if (clearDraft) finishDraft(); return }
        pending = PendingTagsRequest(next, state, if (clearDraft) state.text.toString() else null)
        onValueChange(next)
        if (!clearDraft) inputFocus.requestFocus()
    }
    fun commit(text: String = state.text.toString()) {
        if (!writable || state.composition != null || text.isBlank()) return
        val proposal = proposeTags(value, text, delimiter, max, allowDuplicates,
            editing?.takeIf { value.getOrNull(it) == original })
        if (proposal.values == null) {
            proposal.reason?.let { validation = rejectionMessage(it); onInvalid?.invoke(it) }
        } else { validation = null; request(proposal.values, clearDraft = true) }
    }
    fun beginEdit(index: Int) {
        if (!writable || !editable) return
        editing = index; original = value[index]; pending = null; validation = null
        writeText(value[index], select = true); inputFocus.requestFocus()
    }
    fun remove(index: Int) { request(value.filterIndexed { current, _ -> current != index }, clearDraft = false) }
    val submit by rememberUpdatedState<(String) -> Unit>({ commit(it) })
    LaunchedEffect(value) {
        val accepted = pending?.takeIf { it.values == value }
        if (accepted != null) {
            if (accepted.editor === state && accepted.draft == state.text.toString()) finishDraft()
            pending = null
        } else if (value != lastAccepted) pending = null
        if (editing != null && value.getOrNull(editing ?: -1) != original) { editing = null; original = null }
        lastAccepted = value
    }
    LaunchedEffect(state) {
        var previous = state.text.toString()
        snapshotFlow { state.text.toString() to (state.composition == null) }.drop(1).collect { (text, committed) ->
            val pasted = text.length > previous.length + 1
            val changed = text != previous
            previous = text
            val silent = silentText == text
            silentText = null
            if (changed) {
                val requested = pending
                if (requested != null && requested.editor === state && requested.draft != null && requested.draft != text) pending = null
                inputChanged?.invoke(text); validation = null
            }
            if (canWrite && committed && !silent && (text.endsWith(separator) && !pasted || bulkPaste && pasted && text.contains(separator))) submit(text)
        }
    }
    LabInput(state, label, modifier, enabled = enabled, readOnly = readOnly, size = size,
        placeholder = placeholder, helper = helper, error = error ?: validation,
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
        onKeyboardAction = KeyboardActionHandler { commit() },
        editorModifier = Modifier.focusRequester(inputFocus).onPreviewKeyEvent { event ->
            if (event.type != KeyEventType.KeyDown || !writable || state.composition != null) false
            else when (event.key) {
                Key.Escape -> if (editing != null) { finishDraft(); true } else false
                Key.Backspace, Key.DirectionLeft -> if (state.text.isEmpty() && value.isNotEmpty()) { chipFocus.last().requestFocus(); true } else false
                else -> false
            }
        },
        prefixContent = if (value.isEmpty()) null else ({
            FlowRow(horizontalArrangement = Arrangement.spacedBy(LabComponents.SelectMultipleGap.dp),
                verticalArrangement = Arrangement.spacedBy(LabComponents.SelectMultipleGap.dp)) {
                // Positions are identities: duplicates remain independently editable/removable.
                value.forEachIndexed { index, tag ->
                    LabChip(tag, mode = LabChipMode.Remove, size = LabChipSize.Small, sharp = true,
                        active = editing == index, enabled = writable, accessibilityLabel = if (writable) removeLabel(tag) else tag,
                        onRemove = { remove(index) }, modifier = Modifier.focusRequester(chipFocus[index])
                            .onPreviewKeyEvent { event ->
                                if (event.type != KeyEventType.KeyDown || !writable) false else when (event.key) {
                                    Key.Backspace, Key.Delete -> { remove(index); true }
                                    Key.F2, Key.Enter -> if (editable) { beginEdit(index); true } else false
                                    Key.DirectionLeft, Key.DirectionRight -> {
                                        val forward = (event.key == Key.DirectionRight) != rtl
                                        val next = index + if (forward) 1 else -1
                                        if (next in chipFocus.indices) chipFocus[next].requestFocus() else inputFocus.requestFocus()
                                        true
                                    }
                                    Key.Escape -> { inputFocus.requestFocus(); true }
                                    else -> false
                                }
                            }.pointerInput(writable, editable, index, tag) {
                                if (writable && editable) awaitEachGesture {
                                    val down = awaitFirstDown(requireUnconsumed = false)
                                    val longPress = awaitLongPressOrCancellation(down.id)
                                    if (longPress != null) { longPress.consume(); beginEdit(index); waitForUpOrCancellation()?.consume() }
                                }
                            }.semantics {
                                if (writable && editable) customActions = listOf(CustomAccessibilityAction(editLabel(tag)) { beginEdit(index); true })
                            })
                }
            }
        }))
}
