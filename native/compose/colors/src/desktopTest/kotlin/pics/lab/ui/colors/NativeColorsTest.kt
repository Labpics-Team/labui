package pics.lab.ui.colors

import kotlinx.coroutines.runBlocking
import pics.lab.ui.LabAppearance
import pics.lab.ui.LabPreferences
import pics.lab.ui.LabPreparedColorProgram
import pics.lab.ui.LabThemeState
import pics.lab.ui.initialLabColors
import pics.lab.ui.loadLabColorProgram
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNotEquals
import kotlin.test.assertSame

class NativeColorsTest {
    @Test fun preparedUpdateAcceptsTheWholeThemeOrRetainsThePreviousOne(): Unit = runBlocking {
        val light = LabPreferences()
        val dark = LabPreferences(LabAppearance.Dark, increasedContrast = true)
        LabColorsProgramHost().use { host ->
            val initial = host.resolve(light)
            val theme = LabThemeState(initial, light)
            val prepared = loadLabColorProgram(dark)
            theme.update(host, dark, prepared)
            val accepted = theme.colors
            for (role in prepared.roles) assertEquals(initialLabColors(dark)[role.name], accepted[role.name])
            assertNotEquals(initial["bg-primary"], accepted["bg-primary"])
            assertEquals(dark, theme.preferences)

            val incomplete = LabPreparedColorProgram(prepared.bytes, prepared.background, prepared.roles.dropLast(1))
            assertFailsWith<IllegalArgumentException> { theme.update(host, light, incomplete) }
            assertSame(accepted, theme.colors)
            assertEquals(dark, theme.preferences)
            theme.update(host, light)
            assertSame(initial, theme.colors)
        }
    }

    @Test fun installedNativeSolverMatchesSharedFirstFrameForAllThemes() = runBlocking {
        LabColorsProgramHost().use { host ->
            for (appearance in LabAppearance.entries) for (contrast in listOf(false, true)) {
                val preferences = LabPreferences(appearance = appearance, increasedContrast = contrast)
                val resolved = host.resolve(preferences)
                val initial = initialLabColors(preferences)
                for (role in loadLabColorProgram(preferences).roles) {
                    assertEquals(initial[role.name], resolved[role.name], "${appearance}/${contrast}/${role.name}")
                }
                assertSame(resolved, host.resolve(preferences.copy(reducedMotion = true)))
            }
        }
    }

    @Test fun closedHostRejectsNewWorkAndCloseIsIdempotent(): Unit = runBlocking {
        val host = LabColorsProgramHost()
        host.resolve(LabPreferences())
        host.close()
        host.close()
        assertFailsWith<IllegalStateException> { host.resolve(LabPreferences()) }
        assertFailsWith<IllegalStateException> { host.resolvePrepared(loadLabColorProgram()) }
    }
}
