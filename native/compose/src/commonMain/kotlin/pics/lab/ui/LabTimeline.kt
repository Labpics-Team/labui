package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.CollectionInfo
import androidx.compose.ui.semantics.CollectionItemInfo
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.collectionInfo
import androidx.compose.ui.semantics.collectionItemInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

public enum class LabTimelineStatus { Complete, Current, Upcoming }
public enum class LabTimelineOrientation { Vertical, Horizontal }
@Immutable
public data class LabTimelineItem(
    public val key: String,
    public val title: String,
    public val description: String? = null,
    public val caption: String? = null,
    public val status: LabTimelineStatus = LabTimelineStatus.Upcoming,
)

@Composable
public fun LabTimeline(
    items: List<LabTimelineItem>,
    modifier: Modifier = Modifier,
    orientation: LabTimelineOrientation = LabTimelineOrientation.Vertical,
    label: String = "Ход работы",
    currentDescription: String = "Текущий шаг",
) {
    require(items.all { it.key.isNotBlank() } && items.map { it.key }.distinct().size == items.size) { "Timeline keys must be non-empty and unique" }
    require(items.count { it.status == LabTimelineStatus.Current } <= 1) { "Timeline has at most one current item" }
    val horizontal = orientation == LabTimelineOrientation.Horizontal
    val list = modifier.semantics {
        contentDescription = label
        collectionInfo = CollectionInfo(if (horizontal) 1 else items.size, if (horizontal) items.size else 1)
    }
    if (horizontal) Row(list.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(LabComponents.TimelineHorizontalGap.dp)) {
        items.forEachIndexed { index, item -> key(item.key) {
            val sizing = if (index == items.lastIndex) Modifier.width((LabComponents.TimelineDotSize + LabComponents.TimelineDotOffset).dp) else Modifier.weight(1f)
            Box(sizing.semantics(mergeDescendants = true) {
                collectionItemInfo = CollectionItemInfo(0, 1, index, 1)
                contentDescription = listOfNotNull(item.caption, item.title, item.description).joinToString(". ")
                if (item.status == LabTimelineStatus.Current) stateDescription = currentDescription
            }) {
                TimelineTrack(item.status, index == items.lastIndex, true, Modifier.fillMaxWidth())
            }
        } }
    } else Column(list) {
        items.forEachIndexed { index, item -> key(item.key) {
            Row(Modifier.height(IntrinsicSize.Min).semantics(mergeDescendants = true) {
                collectionItemInfo = CollectionItemInfo(index, 1, 0, 1)
                if (item.status == LabTimelineStatus.Current) stateDescription = currentDescription
            }, horizontalArrangement = Arrangement.spacedBy(LabComponents.TimelineContentGap.dp)) {
                TimelineTrack(item.status, index == items.lastIndex, false, Modifier.fillMaxHeight())
                TimelineContent(item, Modifier.weight(1f).padding(bottom = if (index == items.lastIndex) 0.dp else LabComponents.TimelineItemPadding.dp))
            }
        } }
    }
}

@Composable
private fun TimelineTrack(status: LabTimelineStatus, last: Boolean, horizontal: Boolean, modifier: Modifier) {
    val colors = LocalLabTheme.current.colors
    val dot = colors[if (status == LabTimelineStatus.Upcoming) LabComponents.TimelineRolesInactive else LabComponents.TimelineRolesActive]
    val line = colors[if (status == LabTimelineStatus.Complete) LabComponents.TimelineRolesActive else LabComponents.TimelineRolesInactive]
    val stroke = if (status == LabTimelineStatus.Complete) LabComponents.TimelineActiveStroke else LabComponents.TimelineStroke
    if (horizontal) Row(modifier.padding(start = LabComponents.TimelineDotOffset.dp).clearAndSetSemantics {},
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LabComponents.TimelineTrackGap.dp)) {
        Box(Modifier.size(LabComponents.TimelineDotSize.dp).background(dot, CircleShape))
        if (!last) Box(Modifier.weight(1f).height(stroke.dp).background(line))
    } else Column(modifier.padding(top = LabComponents.TimelineDotOffset.dp).clearAndSetSemantics {},
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(LabComponents.TimelineTrackGap.dp)) {
        Box(Modifier.size(LabComponents.TimelineDotSize.dp).background(dot, CircleShape))
        if (!last) Box(Modifier.weight(1f).width(stroke.dp).background(line))
    }
}

@Composable
private fun TimelineContent(item: LabTimelineItem, modifier: Modifier) {
    val colors = LocalLabTheme.current.colors
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LabComponents.TimelineTextGap.dp)) {
        item.caption?.let { LabText(it, style = LabType.body().withTypography(
            color = colors[LabComponents.TimelineRolesDescription], fontSize = LabComponents.TimelineCaptionFontSize.sp,
            lineHeight = LabComponents.TimelineCaptionLineHeight.sp, fontWeight = FontWeight(LabComponents.TimelineCaptionFontWeight.toInt()),
            letterSpacing = LabComponents.TimelineCaptionLetterSpacing.sp)) }
        LabText(item.title, style = LabType.body().withTypography(
            color = colors[LabComponents.TimelineRolesLabel], fontSize = LabComponents.TimelineTitleFontSize.sp,
            lineHeight = LabComponents.TimelineTitleLineHeight.sp, fontWeight = FontWeight(LabComponents.TimelineTitleFontWeight.toInt()),
            letterSpacing = LabComponents.TimelineTitleLetterSpacing.sp))
        item.description?.let { LabText(it, style = LabType.body().withTypography(
            color = colors[LabComponents.TimelineRolesDescription], fontSize = LabComponents.TimelineDescriptionFontSize.sp,
            lineHeight = LabComponents.TimelineDescriptionLineHeight.sp, fontWeight = FontWeight(LabComponents.TimelineDescriptionFontWeight.toInt()),
            letterSpacing = LabComponents.TimelineDescriptionLetterSpacing.sp)) }
    }
}
