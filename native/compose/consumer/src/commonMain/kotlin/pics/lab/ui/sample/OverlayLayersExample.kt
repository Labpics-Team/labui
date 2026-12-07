package pics.lab.ui.sample

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pics.lab.ui.*

/** Four author recipes over real content; the scene owns its captured background. */
@Composable
fun OverlayLayersExample(theme: LabThemeState) {
    LabTheme(theme) {
        Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"])
            .verticalScroll(rememberScrollState()).padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp)) {
            LabText("Слои фона")
            for ((name, recipe) in listOf("Base" to LabOverlayRecipes.base, "Soft" to LabOverlayRecipes.soft,
                "Strong" to LabOverlayRecipes.strong, "Ghost" to LabOverlayRecipes.ghost)) {
                LabText(name)
                LabScene(Modifier.fillMaxWidth().height(180.dp), background = {
                    Column(Modifier.fillMaxSize().background(theme.colors["fill-info-primary"]).padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        LabText("Проект Labpics")
                        LabText("Команда · Задачи · Обсуждения")
                        LabText("Исследование → Дизайн → Разработка")
                        LabText("Следующая встреча в 15:00")
                    }
                }) { LabOverlayLayer(recipe, Modifier.matchParentSize()) }
            }
        }
    }
}
