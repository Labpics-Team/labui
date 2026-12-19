package pics.lab.ui

import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class ColorPickerContractTest {
    @Test fun hexAndAlphaAreRealCoordinates() {
        val color = LabColorValue.fromHex("#f008")!!
        assertEquals("#ff000088", color.toHex())
        assertTrue(abs(color.alpha - 136f / 255) < .0001f)
        assertEquals(null, LabColorValue.fromHex("not a color"))
        assertFailsWith<IllegalArgumentException> { LabColorValue(LabColorSpace.Lch, Float.NaN, 0f, 0f) }
    }
    @Test fun lchIsD50AndWideGamutValueSurvivesItsSrgbPreview() {
        val red = LabColorValue.fromHex("#ff0000")!!.channels(LabColorModel.Lch)
        assertTrue(abs(red[0] - 54.29f) < .1f)
        assertTrue(abs(red[1] - 106.84f) < .1f)
        assertTrue(abs(red[2] - 40.85f) < .1f)
        val wide = LabColorValue(LabColorSpace.DisplayP3, 1f, 0f, 0f, .5f)
        assertFalse(wide.inGamut(LabColorGamut.Srgb))
        assertTrue(wide.inGamut(LabColorGamut.DisplayP3))
        wide.toColor(LabColorGamut.Srgb)
        assertEquals(LabColorSpace.DisplayP3, wide.space)
        assertEquals(.5f, wide.alpha)
    }
    @Test fun achromaticHueIsPreservedForContinuedEditing() {
        val black = LabColorValue(LabColorSpace.Hsb, 240f, 75f, 0f)
        assertEquals(240f, black.channels(LabColorModel.Hsb)[0])
        assertEquals("#000000", black.toHex())
        assertEquals("#4040ff", black.withChannel(LabColorModel.Hsb, 2, 100f).toHex())
    }
}
