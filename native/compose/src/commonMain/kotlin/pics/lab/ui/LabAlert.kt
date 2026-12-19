package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

public enum class LabAlertTone { Neutral, Danger }
public enum class LabAlertPriority { Polite, Assertive }

/** A persistent message; visibility belongs to the caller and never expires on a timer. */
@Composable
public fun LabAlert(
    heading: String,
    description: String,
    modifier: Modifier = Modifier,
    tone: LabAlertTone = LabAlertTone.Neutral,
    priority: LabAlertPriority = LabAlertPriority.Polite,
    material: LabMaterial = LabMaterial.Solid,
    stackCount: Int = 1,
    hideIcon: Boolean = false,
    dismissLabel: String = "Закрыть уведомление",
    onDismiss: (() -> Unit)? = null,
    icon: (@Composable () -> Unit)? = null,
) {
    val colors = LocalLabTheme.current.colors
    val shape = RoundedCornerShape(LabComponents.AlertRadius.dp)
    val alertPath = remember { Path().apply { addPath(LabComponents.AlertIconPath); fillType = PathFillType.EvenOdd } }
    Column(modifier) {
        LabSurface(LabMaterials.elevated, Modifier.fillMaxWidth(), material, shape,
            strokeWidth = LabComponents.AlertStrokeWidth.dp, strokeColor = colors[LabComponents.AlertRolesBorder]) {
            Row(Modifier.padding(LabComponents.AlertPadding.dp),
                horizontalArrangement = Arrangement.spacedBy(LabComponents.AlertCloseGap.dp)) {
                Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(LabComponents.AlertGap.dp)) {
                    if (!hideIcon) Box(Modifier.size(LabComponents.AlertIconSize.dp).clearAndSetSemantics {}) {
                        if (icon != null) icon() else AlertGlyph(alertPath,
                            LabComponents.AlertIconX, LabComponents.AlertIconY,
                            colors[if (tone == LabAlertTone.Danger) LabComponents.AlertRolesDanger else LabComponents.AlertRolesLabel])
                    }
                    Column(Modifier.weight(1f).semantics(mergeDescendants = true) {
                        liveRegion = if (priority == LabAlertPriority.Assertive) LiveRegionMode.Assertive else LiveRegionMode.Polite
                    }) {
                        if (heading.isNotEmpty()) LabText(heading, style = LabType.body().withTypography(
                            color = colors[LabComponents.AlertRolesLabel],
                            fontSize = LabComponents.AlertTitleFontSize.sp, lineHeight = LabComponents.AlertTitleLineHeight.sp,
                            fontWeight = FontWeight(LabComponents.AlertTitleFontWeight.toInt()),
                            letterSpacing = LabComponents.AlertTitleLetterSpacing.sp))
                        LabText(description, style = LabType.body().withTypography(
                            color = colors[LabComponents.AlertRolesDescription],
                            fontSize = LabComponents.AlertDescriptionFontSize.sp, lineHeight = LabComponents.AlertDescriptionLineHeight.sp,
                            fontWeight = FontWeight(LabComponents.AlertDescriptionFontWeight.toInt()),
                            letterSpacing = LabComponents.AlertDescriptionLetterSpacing.sp))
                    }
                }
                if (onDismiss != null) Box(Modifier.size(LabComponents.AlertIconSize.dp)
                    .semantics { contentDescription = dismissLabel }
                    .clickable(role = Role.Button, onClick = onDismiss)) {
                    AlertGlyph(LabComponents.AlertClosePath, LabComponents.AlertCloseX, LabComponents.AlertCloseY,
                        colors[LabComponents.AlertRolesDescription])
                }
            }
        }
        repeat((stackCount.coerceIn(1, 3) - 1)) { index ->
            val stackShape = RoundedCornerShape(bottomStart = LabComponents.AlertRadius.dp, bottomEnd = LabComponents.AlertRadius.dp)
            Box(Modifier.padding(horizontal = (LabComponents.AlertStackInset * (index + 1)).dp)
                .fillMaxWidth().height(LabComponents.AlertStackHeight.dp)
                .background(colors["bg-primary"], stackShape)
                .border(LabComponents.AlertStrokeWidth.dp, colors[LabComponents.AlertRolesBorder], stackShape)
                .clearAndSetSemantics {})
        }
    }
}

@Composable
private fun AlertGlyph(path: Path, x: Float, y: Float, color: Color) {
    Canvas(Modifier.size(LabComponents.AlertIconSize.dp).clearAndSetSemantics {}) {
        withTransform({
            scale(size.width / LabComponents.AlertIconViewBox, size.height / LabComponents.AlertIconViewBox, Offset.Zero)
            translate(x, y)
        }) { drawPath(path, color) }
    }
}
