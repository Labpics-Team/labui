package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CollectionInfo
import androidx.compose.ui.semantics.CollectionItemInfo
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.collectionInfo
import androidx.compose.ui.semantics.collectionItemInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.max

public enum class LabDataTableSize { Small, Medium }
public enum class LabDataTableContentSize { Small, Medium, Large }
public enum class LabDataTableLevel { Primary, Secondary, Tertiary }
public enum class LabDataTableAlign { Start, End }
public enum class LabDataTableSortDirection { Ascending, Descending }

public data class LabDataTableColumn(
    val key: String,
    val label: String,
    val align: LabDataTableAlign = LabDataTableAlign.Start,
    val sortable: Boolean = false,
    val rowHeader: Boolean = false,
)

public data class LabDataTableCellValue(
    val label: String? = null,
    val caption: String? = null,
    val level: LabDataTableLevel? = null,
)

public data class LabDataTableRow(
    val key: String,
    val cells: Map<String, LabDataTableCellValue>,
    val label: String? = null,
    val disabled: Boolean = false,
    val level: LabDataTableLevel? = null,
)

/** Accepted supplied order. A sort request never reorders the table's rows. */
public data class LabDataTableSort(val column: String, val direction: LabDataTableSortDirection)

public data class LabDataTableStrings(
    val selectPage: String = "Выбрать все доступные строки на этой странице",
    val selectRow: (String) -> String = { "Выбрать строку $it" },
    val selected: (Int) -> String = { "Выбрано строк: $it" },
    val empty: String = "Нет данных",
    val busy: String = "Загрузка данных",
    val ascending: String = "По возрастанию",
    val descending: String = "По убыванию",
    val sort: (String, LabDataTableSortDirection) -> String = { label, direction ->
        "$label: сортировать по ${if (direction == LabDataTableSortDirection.Ascending) "возрастанию" else "убыванию"}"
    },
)

internal fun nextDataTableSort(current: LabDataTableSort?, column: String): LabDataTableSort =
    LabDataTableSort(column, if (current?.column == column && current.direction == LabDataTableSortDirection.Ascending)
        LabDataTableSortDirection.Descending else LabDataTableSortDirection.Ascending)

/** Page actions preserve off-page keys and disabled-row selections. */
internal fun changeDataTableSelection(selected: Set<String>, rows: List<LabDataTableRow>, checked: Boolean, rowKey: String? = null): Set<String> =
    selected.toMutableSet().apply {
        rows.filter { !it.disabled && (rowKey == null || rowKey == it.key) }.forEach {
            if (checked) add(it.key) else remove(it.key)
        }
    }

private fun rowName(row: LabDataTableRow, columns: List<LabDataTableColumn>): String = row.label
    ?: row.cells[(columns.firstOrNull { it.rowHeader } ?: columns.first()).key]?.label?.takeIf { it.isNotEmpty() }
    ?: row.key

/**
 * One bounded page of tabular records. Keys remain stable through filtering and pagination.
 * Selection and sorting are controlled; rejected requests leave all accepted state intact.
 * The horizontal scroll surface preserves the two-dimensional relation on compact screens.
 */
@Composable
public fun LabDataTable(
    columns: List<LabDataTableColumn>,
    rows: List<LabDataTableRow>,
    caption: String,
    modifier: Modifier = Modifier,
    size: LabDataTableSize = LabDataTableSize.Medium,
    striped: Boolean = true,
    separated: Boolean = false,
    selectable: Boolean = false,
    selectedKeys: Set<String> = emptySet(),
    onSelectionChange: (Set<String>) -> Unit = {},
    sort: LabDataTableSort? = null,
    onSortChange: (LabDataTableSort) -> Unit = {},
    busy: Boolean = false,
    strings: LabDataTableStrings = LabDataTableStrings(),
    top: (@Composable () -> Unit)? = null,
    bottom: (@Composable () -> Unit)? = null,
    empty: (@Composable () -> Unit)? = null,
    cell: (@Composable (LabDataTableCellValue, LabDataTableRow, LabDataTableColumn) -> Unit)? = null,
) {
    require(columns.isNotEmpty()) { "DataTable requires at least one column" }
    require(columns.all { it.key.isNotEmpty() } && columns.map { it.key }.distinct().size == columns.size) { "DataTable column keys must be non-empty and unique" }
    require(rows.all { it.key.isNotEmpty() } && rows.map { it.key }.distinct().size == rows.size) { "DataTable row keys must be non-empty and unique" }
    val colors = LocalLabTheme.current.colors
    val available = rows.filterNot { it.disabled }
    val count = available.count { it.key in selectedKeys }
    val all = available.isNotEmpty() && count == available.size
    val mixed = count > 0 && count < available.size
    val rowHeight = if (size == LabDataTableSize.Small) LabComponents.DataTableS.height else LabComponents.DataTableM.height
    val columnCount = columns.size + if (selectable) 1 else 0
    val shape = RoundedCornerShape(LabComponents.DataTableRadius.dp)
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LabComponents.DataTableGap.dp)) {
        top?.invoke()
        BoxWithConstraints(Modifier.fillMaxWidth().clip(shape).background(colors[LabComponents.DataTableRolesPrimary])
            .border(LabComponents.DataTableStrokeWidth.dp, colors[LabComponents.DataTableRolesBorder], shape)) {
            val viewportWidth = with(LocalDensity.current) { if (maxWidth.value.isFinite()) maxWidth.roundToPx() else 0 }
            Layout(modifier = Modifier.horizontalScroll(rememberScrollState()).semantics {
                contentDescription = caption
                collectionInfo = CollectionInfo(max(rows.size, 1) + 1, columnCount)
                if (busy) stateDescription = strings.busy
            }, content = {
                if (selectable) key("header-selection") {
                    TableCellSurface(LabDataTableLevel.Primary, LabDataTableAlign.Start, LabComponents.DataTableS.height, true, 0, 0) {
                        LabCheckbox(all, { onSelectionChange(changeDataTableSelection(selectedKeys, rows, it)) }, "",
                            Modifier.semantics { contentDescription = strings.selectPage }, enabled = !busy && available.isNotEmpty(),
                            indeterminate = mixed, intent = LabIntent.Neutral, size = LabSelectionSize.Large)
                    }
                }
                columns.forEachIndexed { index, column -> key("header", column.key) {
                    TableHeader(column, sort?.takeIf { column.sortable && it.column == column.key }?.direction, busy, strings,
                        index + if (selectable) 1 else 0, onSort = { onSortChange(nextDataTableSort(sort, column.key)) })
                } }
                if (rows.isEmpty()) {
                    Box(Modifier.padding(LabComponents.DataTableGap.dp).heightIn(min = rowHeight.dp)
                        .semantics { collectionItemInfo = CollectionItemInfo(1, 1, 0, columnCount) }, contentAlignment = Alignment.Center) {
                        if (empty != null) empty() else LabText(if (busy) strings.busy else strings.empty,
                            style = tableLabelStyle().copy(color = colors[LabComponents.DataTableRolesCaption]))
                    }
                } else rows.forEachIndexed { rowIndex, row ->
                    val level = row.level ?: if (striped && rowIndex % 2 == 1) LabDataTableLevel.Secondary else LabDataTableLevel.Primary
                    val separate = separated && rowIndex < rows.lastIndex
                    if (selectable) key(row.key, "selection") {
                        TableCellSurface(level, LabDataTableAlign.Start, rowHeight, separate, rowIndex + 1, 0) {
                            LabCheckbox(row.key in selectedKeys,
                                { onSelectionChange(changeDataTableSelection(selectedKeys, rows, it, row.key)) }, "",
                                Modifier.semantics { contentDescription = strings.selectRow(rowName(row, columns)) },
                                enabled = !busy && !row.disabled, intent = LabIntent.Neutral, size = LabSelectionSize.Large)
                        }
                    }
                    columns.forEachIndexed { columnIndex, column -> key(row.key, column.key) {
                        val value = row.cells[column.key] ?: LabDataTableCellValue()
                        TableCellSurface(value.level ?: level, column.align, rowHeight, separate,
                            rowIndex + 1, columnIndex + if (selectable) 1 else 0) {
                            if (cell != null) cell(value, row, column)
                            else LabDataTableCell(value, align = column.align)
                        }
                    } }
                }
            }) { measurables, _ ->
                // Intrinsics establish shared column widths; each cell is then measured once.
                val normalCount = if (rows.isEmpty()) columnCount else measurables.size
                val widths = IntArray(columnCount) { column ->
                    (column until normalCount step columnCount).maxOf { measurables[it].maxIntrinsicWidth(Constraints.Infinity) }
                }
                val extra = (viewportWidth - widths.sum()).coerceAtLeast(0)
                val firstData = if (selectable) 1 else 0
                val dataCount = columnCount - firstData
                for (column in firstData until columnCount) widths[column] += extra / dataCount + if (column - firstData < extra % dataCount) 1 else 0
                val totalWidth = widths.sum()
                val normalRows = normalCount / columnCount
                val heights = IntArray(normalRows) { row ->
                    (0 until columnCount).maxOf { column -> measurables[row * columnCount + column].maxIntrinsicHeight(widths[column]) }
                }
                val cells = (0 until normalCount).map { index ->
                    measurables[index].measure(Constraints.fixed(widths[index % columnCount], heights[index / columnCount]))
                }
                val emptyCell = if (rows.isEmpty()) measurables.last().measure(Constraints.fixedWidth(totalWidth)) else null
                val totalHeight = heights.sum() + (emptyCell?.height ?: 0)
                layout(totalWidth, totalHeight) {
                    var y = 0
                    for (row in 0 until normalRows) {
                        var x = 0
                        for (column in 0 until columnCount) {
                            cells[row * columnCount + column].placeRelative(x, y)
                            x += widths[column]
                        }
                        y += heights[row]
                    }
                    emptyCell?.placeRelative(0, y)
                }
            }
        }
        if (bottom != null) bottom() else if (selectable) LabText(strings.selected(selectedKeys.size),
            Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = tableCaptionStyle())
    }
}

/** The same label/caption/leading/trailing anatomy used by each default cell. */
@Composable
public fun LabDataTableCell(
    value: LabDataTableCellValue,
    modifier: Modifier = Modifier,
    align: LabDataTableAlign = LabDataTableAlign.Start,
    contentSize: LabDataTableContentSize = LabDataTableContentSize.Medium,
    leading: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
) {
    val contentDimension = when (contentSize) {
        LabDataTableContentSize.Small -> LabComponents.DataTableCellContentSizesS
        LabDataTableContentSize.Medium -> LabComponents.DataTableCellContentSizesM
        LabDataTableContentSize.Large -> LabComponents.DataTableCellContentSizesL
    }.dp
    val paddingY = ((LabComponents.DataTableS.height - LabComponents.DataTableCellLabelLineHeight -
        LabComponents.DataTableCellCaptionLineHeight - LabComponents.DataTableCellTextGap) / 2).dp
    Row(modifier.padding(vertical = paddingY), verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(LabComponents.DataTableCellGap.dp)) {
        if (leading != null) Box(Modifier.size(contentDimension), contentAlignment = Alignment.Center) { leading() }
        if (value.label != null || value.caption != null) Column(
            horizontalAlignment = if (align == LabDataTableAlign.End) Alignment.End else Alignment.Start,
            verticalArrangement = Arrangement.spacedBy(LabComponents.DataTableCellTextGap.dp),
        ) {
            value.label?.let { LabText(it, style = tableLabelStyle().copy(fontFeatureSettings = if (align == LabDataTableAlign.End) "tnum" else null), maxLines = 1) }
            value.caption?.let { LabText(it, style = tableCaptionStyle().copy(fontFeatureSettings = if (align == LabDataTableAlign.End) "tnum" else null), maxLines = 1) }
        }
        if (trailing != null) Box(Modifier.size(contentDimension), contentAlignment = Alignment.Center) { trailing() }
    }
}

@Composable
private fun TableCellSurface(level: LabDataTableLevel, align: LabDataTableAlign, height: Float, separate: Boolean,
    row: Int, column: Int, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val colors = LocalLabTheme.current.colors
    val fill = colors[when (level) {
        LabDataTableLevel.Primary -> LabComponents.DataTableRolesPrimary
        LabDataTableLevel.Secondary -> LabComponents.DataTableRolesSecondary
        LabDataTableLevel.Tertiary -> LabComponents.DataTableRolesTertiary
    }]
    val border = colors[LabComponents.DataTableRolesBorder]
    Box(modifier.heightIn(min = height.dp).background(fill).drawWithContent {
        drawContent()
        if (separate) {
            val stroke = LabComponents.DataTableStrokeWidth.dp.toPx()
            drawLine(border, Offset(0f, size.height - stroke / 2), Offset(size.width, size.height - stroke / 2), stroke)
        }
    }.semantics { collectionItemInfo = CollectionItemInfo(row, 1, column, 1) }
        .padding(horizontal = LabComponents.DataTableCellPaddingX.dp),
        contentAlignment = if (align == LabDataTableAlign.End) Alignment.CenterEnd else Alignment.CenterStart,
    ) { content() }
}

@Composable
private fun TableHeader(column: LabDataTableColumn, direction: LabDataTableSortDirection?, busy: Boolean,
    strings: LabDataTableStrings, columnIndex: Int, onSort: () -> Unit) {
    val colors = LocalLabTheme.current.colors
    val interactions = remember { MutableInteractionSource() }
    val focused by interactions.collectIsFocusedAsState()
    val focus = colors[LabComponents.DataTableRolesFocus]
    val next = if (direction == LabDataTableSortDirection.Ascending) LabDataTableSortDirection.Descending else LabDataTableSortDirection.Ascending
    val action = if (column.sortable) Modifier.clickable(interactionSource = interactions, indication = null,
        enabled = !busy, role = Role.Button, onClickLabel = strings.sort(column.label, next), onClick = onSort)
    else Modifier
    TableCellSurface(LabDataTableLevel.Primary, column.align, LabComponents.DataTableS.height, true, 0, columnIndex,
        action.semantics {
            heading()
            if (direction != null) stateDescription = if (direction == LabDataTableSortDirection.Ascending) strings.ascending else strings.descending
        }.drawWithContent {
            drawContent()
            if (focused) {
                val stroke = 2.dp.toPx()
                drawRect(focus, Offset(stroke, stroke), Size(size.width - 2 * stroke, size.height - 2 * stroke), style = Stroke(stroke))
            }
        }) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LabComponents.DataTableCellGap.dp)) {
            LabText(column.label, style = tableCaptionStyle().copy(color = colors[if (direction == null) LabComponents.DataTableRolesCaption else LabComponents.DataTableRolesLabel]), maxLines = 1)
            if (column.sortable) TableSortGlyph(direction, colors[if (direction == null) LabComponents.DataTableRolesCaption else LabComponents.DataTableRolesLabel])
        }
    }
}

@Composable
private fun TableSortGlyph(direction: LabDataTableSortDirection?, color: Color) {
    val ascending = remember { PathParser().parsePathString(LabComponents.DataTableSortGlyphAscending).toPath() }
    val descending = remember { PathParser().parsePathString(LabComponents.DataTableSortGlyphDescending).toPath() }
    Canvas(Modifier.size(LabComponents.DataTableSortGlyphViewBox.dp).clearAndSetSemantics {}) {
        withTransform({
            scale(size.width / LabComponents.DataTableSortGlyphViewBox, size.height / LabComponents.DataTableSortGlyphViewBox, Offset.Zero)
            translate(LabComponents.DataTableSortGlyphX, LabComponents.DataTableSortGlyphY)
        }) {
            if (direction != LabDataTableSortDirection.Descending) drawPath(ascending, color)
            if (direction != LabDataTableSortDirection.Ascending) drawPath(descending, color)
        }
    }
}

@Composable
private fun tableLabelStyle(): TextStyle = LabType.body().withTypography(
    color = LocalLabTheme.current.colors[LabComponents.DataTableRolesLabel],
    fontSize = LabComponents.DataTableCellLabelFontSize.sp, lineHeight = LabComponents.DataTableCellLabelLineHeight.sp,
    fontWeight = FontWeight(LabComponents.DataTableCellLabelFontWeight.toInt()), letterSpacing = LabComponents.DataTableCellLabelLetterSpacing.sp,
)

@Composable
private fun tableCaptionStyle(): TextStyle = LabType.caption().withTypography(
    color = LocalLabTheme.current.colors[LabComponents.DataTableRolesCaption],
    fontSize = LabComponents.DataTableCellCaptionFontSize.sp, lineHeight = LabComponents.DataTableCellCaptionLineHeight.sp,
    fontWeight = FontWeight(LabComponents.DataTableCellCaptionFontWeight.toInt()), letterSpacing = LabComponents.DataTableCellCaptionLetterSpacing.sp,
)
