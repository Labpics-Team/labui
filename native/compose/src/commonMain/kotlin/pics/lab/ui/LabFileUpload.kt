package pics.lab.ui

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import io.github.vinceglb.filekit.dialogs.FileKitMode
import io.github.vinceglb.filekit.dialogs.FileKitType
import io.github.vinceglb.filekit.dialogs.compose.rememberFilePickerLauncher
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.IO
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

public enum class LabFileUploadVariant { Dropzone, Input }

@Immutable
public data class LabFileUploadStrings(
    val choose: String, val remove: String, val clear: String, val description: String,
    val empty: String, val invalid: String, val invalidType: String, val tooLarge: String,
    val tooSmall: String, val tooMany: String, val duplicate: String, val or: String = "or",
) {
    internal fun error(value: LabFileError): String = when (value) {
        LabFileError.InvalidType -> invalidType; LabFileError.TooLarge -> tooLarge; LabFileError.TooSmall -> tooSmall
        LabFileError.TooMany -> tooMany; LabFileError.Duplicate -> duplicate; LabFileError.Unreadable -> invalid
    }
    public companion object {
        public val English: LabFileUploadStrings = LabFileUploadStrings("Choose files", "Remove", "Clear files", "Choose files on your device.",
            "No files selected.", "This file cannot be read.", "File type is not accepted.", "File is too large.", "File is too small.", "Too many files.", "File is already selected.")
        public val Russian: LabFileUploadStrings = LabFileUploadStrings("Выбрать файлы", "Удалить", "Очистить", "Выберите файлы на устройстве.",
            "Файлы не выбраны.", "Не удалось прочитать файл.", "Недопустимый тип файла.", "Файл слишком большой.", "Файл слишком маленький.", "Превышено число файлов.", "Файл уже выбран.", "или")
    }
}
private data class FileUploadState(val value: List<LabUploadFile>, val limits: LabFileLimits, val enabled: Boolean,
    val change: (List<LabUploadFile>) -> Unit, val reject: ((List<LabFileRejection>) -> Unit)?)

/** Platform-native selection, controlled accepted files, and lazy content access. */
@Composable
public fun LabFileUpload(
    value: List<LabUploadFile>, onValueChange: (List<LabUploadFile>) -> Unit, label: String,
    modifier: Modifier = Modifier, limits: LabFileLimits = LabFileLimits(),
    disabled: Boolean = false, readOnly: Boolean = false, required: Boolean = false,
    description: String? = null, error: String? = null,
    strings: LabFileUploadStrings = LabFileUploadStrings.English,
    onRejected: ((List<LabFileRejection>) -> Unit)? = null,
    onPickerError: ((Throwable) -> Unit)? = null,
    variant: LabFileUploadVariant = LabFileUploadVariant.Dropzone,
    size: LabControlSize = LabControlSize.Medium,
) {
    val scope = rememberCoroutineScope()
    val accepted = limits.accepted(value)
    val enabled = !disabled && !readOnly && limits.valid
    val latest by rememberUpdatedState(FileUploadState(accepted, limits, enabled, onValueChange, onRejected))
    var busy by remember { mutableStateOf(false) }
    var rejection by remember { mutableStateOf(emptyList<LabFileRejection>()) }
    var pickerError by remember { mutableStateOf(false) }
    val extensions = limits.accept.filter { it.startsWith('.') }.map { it.drop(1) }.toSet()
    val pickerType = if (extensions.size == limits.accept.size && extensions.isNotEmpty()) FileKitType.File(extensions) else FileKitType.File()
    val launcher = rememberFilePickerLauncher(type = pickerType, mode = FileKitMode.Multiple(),
        onError = { failure -> busy = false; pickerError = true; onPickerError?.invoke(failure) },
    ) { selected ->
        if (selected == null) { busy = false } else scope.launch {
            try {
                val files = withContext(Dispatchers.IO) { selected.map { LabUploadFile.fromPlatform(it) } }
                val state = latest
                if (state.enabled) {
                    val existing = if (state.limits.maxFiles == 1) emptyList() else state.value
                    val keys = existing.mapTo(mutableSetOf()) { it.key }
                    val added = mutableListOf<LabUploadFile>(); val rejected = mutableListOf<LabFileRejection>()
                    for (file in files) {
                        val problems = state.limits.errors(file).toMutableList()
                        if (!keys.add(file.key)) problems += LabFileError.Duplicate
                        if (problems.isEmpty()) added += file else rejected += LabFileRejection(file, problems)
                    }
                    if (existing.size + added.size > state.limits.maxFiles) {
                        rejected += added.map { LabFileRejection(it, listOf(LabFileError.TooMany)) }; added.clear()
                    }
                    rejection = rejected; pickerError = false
                    if (rejected.isNotEmpty()) state.reject?.invoke(rejected)
                    if (added.isNotEmpty()) state.change(existing + added)
                }
            } catch (cancelled: CancellationException) { throw cancelled }
            catch (failure: Exception) { pickerError = true; onPickerError?.invoke(failure) }
            finally { busy = false }
        }
    }
    val colors = LocalLabTheme.current.colors
    val caption = LabType.caption().copy(color = colors["label-secondary"])
    val descriptionStyle = LabType.body().copy(color = colors["label-secondary"])
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LabComponents.CardGap.dp)) {
        if (description != null) LabText(description, style = descriptionStyle)
        FileUploadControl(accepted.joinToString { it.name }, label, required, enabled, disabled, busy,
            invalid = !error.isNullOrEmpty(), variant = variant, size = size, strings = strings,
            browse = { busy = true; pickerError = false; launcher.launch() })
        for (file in accepted) key(file.key) {
            Row(Modifier.fillMaxWidth().border(1.dp, colors["border-base"], RoundedCornerShape(LabComponents.InputM.radius.dp)).padding(8.dp),
                horizontalArrangement = Arrangement.spacedBy(LabComponents.CardGap.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(LabComponents.CardTextGap.dp)) {
                    LabText(file.name)
                    LabText("${file.size} B", style = caption)
                }
                LabButton(strings.remove, { onValueChange(accepted.filterNot { it.key == file.key }) },
                    Modifier.semantics { contentDescription = "${strings.remove} ${file.name}" }, intent = LabIntent.Neutral,
                    kind = LabButtonKind.Ghost, size = LabControlSize.Small, enabled = enabled)
            }
        }
        if (accepted.isNotEmpty()) LabButton(strings.clear, { onValueChange(emptyList()); rejection = emptyList() }, intent = LabIntent.Neutral,
            kind = LabButtonKind.Ghost, size = LabControlSize.Small, enabled = enabled)
        val messages = rejection.map { "${it.file.name}: ${it.errors.joinToString(" ") { code -> strings.error(code) }}" } +
            listOfNotNull(error, if (pickerError) strings.invalid else null)
        if (messages.isNotEmpty()) LabText(messages.joinToString("\n"), Modifier.semantics { liveRegion = LiveRegionMode.Polite }, LabType.body())
    }
}
