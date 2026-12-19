package pics.lab.ui.sample

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.*
import androidx.compose.ui.unit.dp
import pics.lab.ui.*

/** Real platform files, ready for the application's streaming transport. */
@Composable
fun FileUploadExample() {
    var files by remember { mutableStateOf(emptyList<LabUploadFile>()) }
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        LabFileUpload(files, { files = it }, "Материалы исследования",
            limits = LabFileLimits(accept = listOf(".pdf", "image/*"), maxFiles = 3, maxFileSize = 10 * 1024 * 1024),
            description = "До трёх PDF или изображений, не более 10 МБ каждый.",
            strings = LabFileUploadStrings.Russian)
        LabFileUpload(files, { files = it }, "Те же материалы в компактном поле",
            limits = LabFileLimits(accept = listOf(".pdf", "image/*"), maxFiles = 3, maxFileSize = 10 * 1024 * 1024),
            strings = LabFileUploadStrings.Russian, variant = LabFileUploadVariant.Input, size = LabControlSize.Medium)
        LabText(if (files.isEmpty()) "Файлы не выбраны" else "Готово к отправке: ${files.joinToString { it.name }}")
    }
}
