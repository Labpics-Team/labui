package pics.lab.ui

import androidx.compose.ui.graphics.Color
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class LabThemeStateTest {
    @Test fun failedUpdateKeepsBothPaletteAndPreferences() = runTest {
        val state = LabThemeState(LabColorOutput(mapOf("label-primary" to Color.Black)))
        val host = object : ColorProgramHost {
            override suspend fun resolve(preferences: LabPreferences): LabColorOutput = error("Rejected input")
            override fun close() {}
        }
        assertFailsWith<IllegalStateException> { state.update(host, LabPreferences(LabAppearance.Dark)) }
        assertEquals(Color.Black, state.colors["label-primary"])
        assertEquals(LabAppearance.Light, state.preferences.appearance)
    }

    @Test fun builtInUpdateCannotBeOverwrittenByAnEarlierPreparedUpdate() = runTest {
        val first = CompletableDeferred<Unit>()
        val entered = CompletableDeferred<Unit>()
        val light = LabPreferences()
        val dark = LabPreferences(LabAppearance.Dark)
        val state = LabThemeState(initialLabColors(light))
        val host = object : PreparedColorProgramHost {
            override suspend fun resolve(preferences: LabPreferences) = initialLabColors(preferences)
            override suspend fun resolvePrepared(prepared: LabPreparedColorProgram): LabColorOutput {
                entered.complete(Unit)
                first.await()
                return initialLabColors(dark)
            }
            override fun close() {}
        }
        val program = loadLabColorProgram(dark)
        val slow = async { state.update(host, dark, program) }
        entered.await()
        state.update(host, light)
        first.complete(Unit)
        slow.await()
        assertEquals(initialLabColors(light), state.colors)
        assertEquals(light, state.preferences)
    }

    @Test fun authoredBlurSigmaSurvivesDensityConversion() {
        for (density in listOf(1f, 1.25f, 2f, 3f)) {
            for (radius in listOf(12f, 20f, 25f, 128f)) {
                val physicalRadius = hazeRadius(radius, density) * density
                val actualSigma = physicalRadius * .57735f + .5f
                assertEquals(radius * .5f * density, actualSigma, .0001f)
            }
        }
    }
}
