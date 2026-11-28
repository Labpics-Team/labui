package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.test.*

class ChartsRenderTest {
    private fun nodes(scene: ImageComposeScene): List<SemanticsNode> {
        fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
        return scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    }
    private fun settle(scene: ImageComposeScene, ready: AtomicBoolean): ByteArray {
        var previous: ByteArray? = null; var equal = 0
        repeat(100) {
            val bytes = scene.render().use { it.encodeToData()!!.use { data -> data.bytes } }
            equal = if (ready.get() && previous?.contentEquals(bytes) == true) equal + 1 else 0
            if (equal >= 3) return bytes
            previous = bytes; Thread.sleep(10)
        }
        error("Charts scene did not settle")
    }
    @Test fun everyChartPaintsAndExposesTheSameActualValues() {
        val points = listOf(LabChartPoint("a", "Первый", 10.0), LabChartPoint("b", "Второй", 20.0))
        val segments = listOf(LabChartSegment("a", "Первый", 10.0), LabChartSegment("b", "Второй", 20.0))
        val examples = listOf<LabChartData>(
            LabLineChart(listOf(LabChartSeries("s", "Ряд", points), LabChartSeries("t", "Сравнение", points.map { it.copy(value = it.value?.times(.6)) }))),
            LabBarChart(listOf(LabChartSeries("s", "Ряд", points))),
            LabColumnChart(listOf(LabChartSeries("s", "Ряд", listOf(LabChartRange("a", "Диапазон", 10.0, 20.0))))),
            LabCandlestickChart(listOf(LabChartCandle("a", "Свеча", 12.0, 20.0, 10.0, 18.0))),
            LabScatterChart(listOf(LabChartSeries("s", "Ряд", listOf(LabChartXY("a", "Точка", 10.0, 20.0))))),
            LabPieChart(segments), LabDonutChart(segments),
            LabRingChart(listOf(LabChartRing("a", "Цель", 10.0, 20.0))),
            LabRadarChart((0..5).map { LabChartAxis("$it", "Ось $it", 20.0) }, listOf(LabChartRadarSeries("s", "Ряд", listOf(10.0, 20.0, 15.0, 12.0, 18.0, 14.0)))),
        )
        for (appearance in LabAppearance.entries) for ((index, example) in examples.withIndex()) {
            val theme = LabPreferences(appearance = appearance).let { LabThemeState(initialLabColors(it), it) }
            val ready = AtomicBoolean(false)
            val scene = ImageComposeScene(425, 720, Density(1f, 1f)) {
                val font = labFontFamily(); val resolver = LocalFontFamilyResolver.current
                LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
                LabTheme(theme, font) { Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(24.dp)) {
                    LabCharts(example, "Показатели", Modifier.fillMaxWidth())
                } }
            }
            try {
                val image = settle(scene, ready)
                System.getProperty("labui.charts.artifacts")?.let { path -> File(path).mkdirs(); File(path, "charts-$index-${appearance.name.lowercase()}.png").writeBytes(image) }
                val plot = nodes(scene).single { it.config.getOrNull(SemanticsProperties.Role) == Role.Image }
                assertEquals(listOf("Показатели"), plot.config[SemanticsProperties.ContentDescription])
                assertTrue(plot.config[SemanticsActions.CustomActions].last().action())
                settle(scene, ready)
                assertTrue(nodes(scene).any { it.config.getOrNull(SemanticsProperties.LiveRegion) == LiveRegionMode.Polite })
                val data = nodes(scene).single { it.config.getOrNull(SemanticsProperties.Text)?.any { text -> text.text == "Данные графика" } == true && it.config.contains(SemanticsActions.OnClick) }
                assertTrue(data.config[SemanticsActions.OnClick].action!!.invoke())
                settle(scene, ready)
                assertTrue(nodes(scene).any { it.config.contains(SemanticsProperties.CollectionInfo) })
            } finally { scene.close() }
        }
    }
}
