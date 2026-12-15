package pics.lab.ui.sample

import java.awt.Font
import java.awt.FontFormatException
import kotlin.test.Test
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking
import org.jetbrains.compose.resources.getFontResourceBytes
import org.jetbrains.compose.resources.getSystemResourceEnvironment
import pics.lab.ui.resources.Res
import pics.lab.ui.resources.allFontResources

class FontConsumerTest {
    @Test
    fun everyFontExposedByTheInstalledSdkCanBeOpened() = runBlocking {
        val fonts = Res.allFontResources
        assertTrue(fonts.isNotEmpty(), "The installed UI exposes no fonts")
        val environment = getSystemResourceEnvironment()
        for ((name, resource) in fonts) {
            val bytes = getFontResourceBytes(environment, resource)
            try {
                Font.createFont(Font.TRUETYPE_FONT, bytes.inputStream())
            } catch (error: FontFormatException) {
                throw AssertionError("Res.font.$name cannot be opened as a font", error)
            }
        }
    }
}
