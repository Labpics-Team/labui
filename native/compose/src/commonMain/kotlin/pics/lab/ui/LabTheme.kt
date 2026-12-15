package pics.lab.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily

public enum class LabAppearance { Light, Dark }

@Immutable
public data class LabPreferences(
    public val appearance: LabAppearance = LabAppearance.Light,
    public val increasedContrast: Boolean = false,
    public val reducedMotion: Boolean = false,
    public val reducedTransparency: Boolean = false,
)

/** A platform adapter owns Colors Programs for one theme scope. Components only receive output roles. */
public interface ColorProgramHost : AutoCloseable {
    /** Return the full output of one accepted update, independently of diagnostic feasibility. */
    @Throws(Exception::class)
    public suspend fun resolve(preferences: LabPreferences): LabColorOutput
}

/** A native host that can also evaluate application-supplied Lab UI programs. */
public interface PreparedColorProgramHost : ColorProgramHost {
    @Throws(Exception::class)
    public suspend fun resolvePrepared(prepared: LabPreparedColorProgram): LabColorOutput
}

@Immutable
public class LabColorOutput(colors: Map<String, Color>) {
    private val roles = colors.toMap()
    init {
        require(roles.isNotEmpty()) { "Colors Program returned no output roles" }
        require(roles.values.all { it != Color.Unspecified }) { "Colors Program returned an unspecified color" }
    }
    public operator fun get(role: String): Color = requireNotNull(roles[role]) { "Missing Colors output role: $role" }

    internal fun requireRolesOf(profile: LabColorOutput) {
        require(roles.keys.containsAll(profile.roles.keys)) { "Missing Lab UI roles: ${profile.roles.keys - roles.keys}" }
    }
}

/** Failed or superseded updates retain the last complete, usable theme. */
@Stable
public class LabThemeState(initialColors: LabColorOutput, initialPreferences: LabPreferences = LabPreferences()) {
    private var accepted by mutableStateOf(initialColors to initialPreferences)
    public val colors: LabColorOutput get() = accepted.first
    public val preferences: LabPreferences get() = accepted.second
    private var revision = 0L

    public suspend fun update(host: ColorProgramHost, next: LabPreferences) {
        update(next) { host.resolve(next) }
    }

    /** Install a complete prepared profile for these preferences using the same revision as built-in updates. */
    @Throws(Exception::class)
    public suspend fun update(host: PreparedColorProgramHost, next: LabPreferences, prepared: LabPreparedColorProgram) {
        update(next) { host.resolvePrepared(prepared).also { it.requireRolesOf(initialLabColors(next)) } }
    }

    private suspend inline fun update(next: LabPreferences, resolve: () -> LabColorOutput) {
        val request = ++revision
        val output = resolve()
        if (request == revision) accepted = output to next
    }
}

internal val LocalLabTheme = staticCompositionLocalOf<LabThemeState> { error("Wrap content in LabTheme") }
internal val LocalLabFont = staticCompositionLocalOf<FontFamily> { FontFamily.Default }

@Composable
public fun LabTheme(state: LabThemeState, fontFamily: FontFamily = labFontFamily(), content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalLabTheme provides state, LocalLabFont provides fontFamily, content = content)
}

@Composable
public expect fun labFontFamily(): FontFamily

internal object LabType {
    @Composable
    fun body(): TextStyle = LabTextStyles.Body.withTypography(
        color = LocalLabTheme.current.colors["label-primary"], fontFamily = LocalLabFont.current,
    )
    @Composable
    fun emphasized(): TextStyle = LabTextStyles.BodyEmphasized.withTypography(
        color = LocalLabTheme.current.colors["label-primary"], fontFamily = LocalLabFont.current,
    )
    @Composable
    fun caption(): TextStyle = LabTextStyles.CaptionXs.withTypography(
        color = LocalLabTheme.current.colors["label-primary"], fontFamily = LocalLabFont.current,
    )
    @Composable
    fun title(): TextStyle = LabTextStyles.Headline.withTypography(
        color = LocalLabTheme.current.colors["label-primary"], fontFamily = LocalLabFont.current,
    )
}
