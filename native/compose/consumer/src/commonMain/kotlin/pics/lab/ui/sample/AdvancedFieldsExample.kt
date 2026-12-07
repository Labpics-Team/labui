package pics.lab.ui.sample

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pics.lab.ui.*

/** A complete local form: accepted selections, native editors, validation and explicit reset. */
@Composable
fun AdvancedFieldsExample(theme: LabThemeState) {
    var team by rememberSaveable { mutableStateOf(listOf("design")) }
    var tags by rememberSaveable { mutableStateOf(listOf("Дизайн-система")) }
    var range by rememberSaveable { mutableStateOf(listOf(25f, 75f)) }
    var saved by rememberSaveable { mutableStateOf(false) }
    val budget = rememberTextFieldState("12.5")
    val code = rememberTextFieldState()
    val teams = remember { listOf(LabSelectItem("design", "Дизайн"), LabSelectItem("engineering", "Разработка"), LabSelectItem("archive", "Архив", disabled = true)) }
    LabTheme(theme) {
        Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).verticalScroll(rememberScrollState()).padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp)) {
            LabText("Настройки проекта")
            LabCombobox(team, { team = it; saved = false }, teams, "Команда",
                placeholder = "Найти команду", noResultsLabel = "Команд не найдено", openLabel = "Показать команды")
            LabNumberInput(budget, "Бюджет, тыс. ₽", min = 0.0, max = 100.0, step = .5,
                increaseLabel = "Увеличить бюджет", decreaseLabel = "Уменьшить бюджет", invalidMessage = "Введите число")
            LabTagsInput(tags, { tags = it; saved = false }, "Метки", max = 5, addOnPaste = true,
                placeholder = "Добавить метку", helper = "Enter добавляет метку. Долгое нажатие или F2 редактирует её.",
                removeLabel = { "Удалить $it" }, editLabel = { "Изменить $it" },
                rejectionMessage = { if (it == LabTagsRejection.Duplicate) "Такая метка уже есть" else "Можно добавить не больше пяти меток" })
            LabSlider(range, { range = it; saved = false }, "Диапазон загрузки", step = 5f, showValue = true,
                valueDescription = { "${it.toInt()}%" }, thumbLabel = { if (it == 0) "Минимальная загрузка" else "Максимальная загрузка" })
            LabSlider(listOf(range.last()), { range = listOf(minOf(range.first(), it.first()), it.first()); saved = false },
                "Максимальная загрузка", variant = LabSliderVariant.Circular, step = 5f, showValue = true)
            LabSlider(listOf(range.last()), { range = listOf(minOf(range.first(), it.first()), it.first()); saved = false },
                "Загрузка", variant = LabSliderVariant.Large, step = 5f)
            LabPinInput(code, "Код подтверждения", count = 6, otp = true, helper = "Вставьте или введите шесть цифр.")
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                LabButton("Сохранить", { saved = true }, enabled = code.text.length == 6 &&
                    (budget.text.toString().toDoubleOrNull()?.let { it in 0.0..100.0 } == true))
                LabButton("Сбросить", {
                    team = listOf("design"); tags = listOf("Дизайн-система"); range = listOf(25f, 75f)
                    budget.edit { replace(0, length, "12.5") }; code.edit { replace(0, length, "") }; saved = false
                }, intent = LabIntent.Neutral, kind = LabButtonKind.Ghost)
            }
            if (saved) LabText("Настройки сохранены")
        }
    }
}
