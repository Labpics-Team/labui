package pics.lab.ui

import androidx.compose.ui.unit.*
import kotlin.test.*

class TooltipPositionTest {
    @Test fun flipReportsTheActualSideAndAnchorAfterClamping() {
        var side = LabOverlayPlacement.Top
        var anchor = IntOffset.Zero
        val provider = LabOverlayPosition(LabOverlayPlacement.Top, 8) { result, point -> side = result; anchor = point }
        val offset = provider.calculatePosition(IntRect(0, 0, 20, 20), IntSize(300, 300), LayoutDirection.Ltr, IntSize(100, 70))
        assertEquals(LabOverlayPlacement.Bottom, side)
        assertEquals(IntOffset(0, 28), offset)
        assertEquals(IntOffset(10, -18), anchor)
    }
    @Test fun logicalSidesAndAlignmentFollowRtl() {
        val bounds = IntRect(130, 130, 170, 170)
        val window = IntSize(400, 400)
        val popup = IntSize(100, 70)
        val start = LabOverlayPosition(LabOverlayPlacement.Start, 8)
        assertEquals(IntOffset(22, 115), start.calculatePosition(bounds, window, LayoutDirection.Ltr, popup))
        assertEquals(IntOffset(178, 115), start.calculatePosition(bounds, window, LayoutDirection.Rtl, popup))
        val aligned = LabOverlayPosition(LabOverlayPlacement.Top, 8, LabTooltipAlignment.Start, 34)
        assertEquals(116, aligned.calculatePosition(bounds, window, LayoutDirection.Ltr, popup).x)
        assertEquals(84, aligned.calculatePosition(bounds, window, LayoutDirection.Rtl, popup).x)
    }
}
