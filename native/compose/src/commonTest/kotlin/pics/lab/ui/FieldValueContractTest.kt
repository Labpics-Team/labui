package pics.lab.ui

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class FieldValueContractTest {
    @Test fun decimalSteppingRetainsSmallStepsAndOffsetBounds() {
        assertEquals(.3, steppedNumber(.2, 1, .1, null, null))
        assertEquals(.15, steppedNumber(.05, 1, .1, .05, 1.0))
        assertEquals(2e-15, steppedNumber(1e-15, 1, 1e-15, null, null))
        assertEquals(10.0, steppedNumber(9.9, 1, .5, 0.0, 10.0))
        assertEquals(0.0, steppedNumber(.1, -1, 1.0, 0.0, 10.0))
        assertEquals(5.0, steppedNumber(null, 1, 1.0, 5.0, 10.0))
        assertNull(finiteNumber("1e9999"))
        assertNull(finiteNumber("-"))
    }

    @Test fun pinPasteUsesOneBoundedNativeValue() {
        assertEquals("123456", pinText("12 34-567", 6, LabPinValueType.Numeric))
        assertEquals("AbC", pinText("A1b2C", 4, LabPinValueType.Alphabetic))
        assertEquals("A1b2", pinText("A1b2C", 4, LabPinValueType.Alphanumeric))
    }

    @Test fun tagsProposalsRejectTheWholeInvalidChangeAndAddressDuplicatesByPosition() {
        val original = listOf("Design", "Code")
        assertEquals(TagsProposal(null, LabTagsRejection.Duplicate), proposeTags(original, "Design,QA", ",", null, false, null))
        assertEquals(TagsProposal(null, LabTagsRejection.Maximum), proposeTags(original, "QA,Review", ",", 3, false, null))
        assertEquals(listOf("Design", "QA", "Review"), proposeTags(original, "QA,Review", ",", 3, false, 1).values)
        assertEquals(listOf("A", "B"), proposeTags(listOf("A", "A"), "B", ",", null, true, 1).values)
        assertEquals(original, proposeTags(original, " ", ",", null, false, null).values)
    }

    @Test fun sliderRequestsSnapWithoutCrossingAndCanReachAnOffGridEndpoint() {
        assertEquals(listOf(20f, 60f), sliderRequest(listOf(20f, 60f), 0, 23f, 0f, 100f, 10f))
        assertEquals(listOf(60f, 60f), sliderRequest(listOf(20f, 60f), 0, 90f, 0f, 100f, 10f))
        assertEquals(listOf(94f), sliderRequest(listOf(20f), 0, 94f, 0f, 94f, 10f))
        assertEquals(listOf(20f), sliderRequest(listOf(20f), 0, Float.NaN, 0f, 100f, 10f))
    }

    @Test fun comboboxNavigationUsesStableEnabledKeysIncludingTheEmptyKey() {
        val items = listOf(LabSelectItem("", "Unassigned"), LabSelectItem("locked", "Locked", true), LabSelectItem("design", "Design"))
        assertEquals("", nextComboboxValue(items, null, 1))
        assertEquals("design", nextComboboxValue(items, "", 1))
        assertEquals("", nextComboboxValue(items, "design", 1))
        assertNull(nextComboboxValue(items.filter { it.disabled }, null, 1))
    }

    @Test fun circularSliderUsesClockwiseQuartersAndClampsInsteadOfWrappingAtTheSeam() {
        assertEquals(.25f, circularSliderFraction(94f, 48f, 96f, 96f))
        assertEquals(.5f, circularSliderFraction(48f, 94f, 96f, 96f))
        assertEquals(.75f, circularSliderFraction(2f, 48f, 96f, 96f))
        assertNull(circularSliderFraction(48f, 48f, 96f, 96f))
        assertEquals(1f, circularSliderProgress(.98f, .98f, .02f))
        assertEquals(0f, circularSliderProgress(.02f, .02f, .98f))
        assertEquals(.97f, circularSliderProgress(1f, .02f, .99f), .00001f)
    }
}
