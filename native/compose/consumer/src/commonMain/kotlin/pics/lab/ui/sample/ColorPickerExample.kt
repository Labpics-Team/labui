package pics.lab.ui.sample

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pics.lab.ui.*

@Composable
fun ColorPickerExample() {
    var color by remember { mutableStateOf(LabColorValue.Default) }
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Box(Modifier.fillMaxWidth().height(48.dp).background(color.toColor(), RoundedCornerShape(12.dp)))
        LabColorPicker(color, { color = it }, strings = LabColorPickerStrings.Russian, label = "Цвет проекта")
        LabText("sRGB для экспорта: ${color.toHex()}")
    }
}
