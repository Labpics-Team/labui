package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class DataTableRenderTest {
    private fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
    private fun nodes(scene: ImageComposeScene) = scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    private fun settle(scene: ImageComposeScene, ready: AtomicBoolean): ByteArray {
        var previous: ByteArray? = null
        var equal = 0
        repeat(100) {
            val bytes = scene.render().use { it.encodeToData()!!.use { data -> data.bytes } }
            equal = if (ready.get() && previous?.contentEquals(bytes) == true) equal + 1 else 0
            if (equal >= 3) return bytes
            previous = bytes
            Thread.sleep(10)
        }
        error("DataTable scene did not settle")
    }

    @Test fun controlledRequestsAndTableSemanticsSurviveBothThemesAndLargeText() {
        for (appearance in LabAppearance.entries) for (fontScale in listOf(1f, 2f)) {
            val theme = LabPreferences(appearance = appearance).let { LabThemeState(initialLabColors(it), it) }
            val ready = AtomicBoolean(false)
            var selected by mutableStateOf(setOf("outside", "anna"))
            var accepted by mutableStateOf(false)
            var empty by mutableStateOf(false)
            var requested = emptySet<String>()
            var requestedSort: LabDataTableSort? = null
            val columns = listOf(LabDataTableColumn("name", "Участник", rowHeader = true),
                LabDataTableColumn("amount", "Сумма", LabDataTableAlign.End, sortable = true))
            val rows = listOf(
                LabDataTableRow("anna", mapOf("name" to LabDataTableCellValue("Анна", "Москва"), "amount" to LabDataTableCellValue("100 000 ₽"))),
                LabDataTableRow("boris", mapOf("name" to LabDataTableCellValue("Борис", "Лондон"), "amount" to LabDataTableCellValue("65 000 ₽"))),
                LabDataTableRow("locked", mapOf("name" to LabDataTableCellValue("Архив"), "amount" to LabDataTableCellValue("42 000 ₽")), disabled = true),
            )
            val scene = ImageComposeScene(640, 580, Density(1f, fontScale)) {
                val font = labFontFamily()
                val resolver = LocalFontFamilyResolver.current
                LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
                LabTheme(theme, font) {
                    Column(Modifier.fillMaxSize().background(theme.colors["bg-grouped-primary"]).padding(24.dp)) {
                        LabDataTable(columns, if (empty) emptyList() else rows, "Счета участников", selectable = true,
                            selectedKeys = selected, onSelectionChange = { requested = it; if (accepted) selected = it },
                            onSortChange = { requestedSort = it })
                    }
                }
            }
            fun selectPage() = nodes(scene).single { it.config.getOrNull(SemanticsProperties.ContentDescription)?.contains("Выбрать все доступные строки на этой странице") == true }
            try {
                val image = settle(scene, ready)
                System.getProperty("labui.dataTable.artifacts")?.let { root ->
                    File(root).mkdirs()
                    File(root, "data-table-compose-${appearance.name.lowercase()}-${(fontScale * 100).toInt()}.png").writeBytes(image)
                }
                val collection = nodes(scene).single { it.config.contains(SemanticsProperties.CollectionInfo) }.config[SemanticsProperties.CollectionInfo]
                assertEquals(4, collection.rowCount)
                assertEquals(3, collection.columnCount)
                assertEquals(ToggleableState.Indeterminate, selectPage().config[SemanticsProperties.ToggleableState])
                selectPage().config[SemanticsActions.OnClick].action!!.invoke()
                settle(scene, ready)
                assertEquals(setOf("outside", "anna", "boris"), requested)
                assertEquals(setOf("outside", "anna"), selected)
                assertEquals(ToggleableState.Indeterminate, selectPage().config[SemanticsProperties.ToggleableState])
                accepted = true
                settle(scene, ready)
                selectPage().config[SemanticsActions.OnClick].action!!.invoke()
                settle(scene, ready)
                assertEquals(setOf("outside", "anna", "boris"), selected)
                val sort = nodes(scene).single { it.config.getOrNull(SemanticsActions.OnClick)?.label?.startsWith("Сумма:") == true }
                sort.config[SemanticsActions.OnClick].action!!.invoke()
                settle(scene, ready)
                assertEquals(LabDataTableSort("amount", LabDataTableSortDirection.Ascending), requestedSort)
                assertTrue(!sort.config.contains(SemanticsProperties.StateDescription))
                empty = true
                settle(scene, ready)
                assertTrue(selectPage().config.contains(SemanticsProperties.Disabled))
                assertTrue(nodes(scene).any { it.config.getOrNull(SemanticsProperties.Text)?.any { text -> text.text == "Нет данных" } == true })
                assertEquals(setOf("outside", "anna", "boris"), selected)
            } finally { scene.close() }
        }
    }
}
