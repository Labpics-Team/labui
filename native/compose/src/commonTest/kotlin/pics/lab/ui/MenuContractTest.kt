package pics.lab.ui

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class MenuContractTest {
    @Test fun rejectsAmbiguousCommandsAndCheckedSubmenus() {
        assertFailsWith<IllegalArgumentException> { requireMenuItems(listOf(LabMenuItem("a", "A", children = listOf(LabMenuItem("a", "Again"))))) }
        assertFailsWith<IllegalArgumentException> { requireMenuItems(listOf(LabMenuItem("a", "A", type = LabMenuItemType.Checkbox, children = listOf(LabMenuItem("b", "B"))))) }
        requireMenuItems(listOf(LabMenuItem("a", "A"), LabMenuItem("separator", "", type = LabMenuItemType.Separator)))
    }
    @Test fun dockMagnificationDependsOnlyOnTheImmediateNeighbors() {
        assertEquals(listOf(DockItemState.Rest, DockItemState.Neighbor, DockItemState.Active, DockItemState.Neighbor, DockItemState.Rest),
            (0..4).map { dockItemState(it, 2) })
        assertEquals(DockItemState.Rest, dockItemState(2, 2, disabled = true))
        assertEquals(DockItemState.Rest, dockItemState(0, -1))
    }
}
