package pics.lab.ui

import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.KeyboardActionHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.ceil

/** The field supplies the authored icon size and its current caption paint. */
@Immutable
public data class LabInputIconScope(public val color: Color, public val size: Dp)

/** State-based input keeps selection and IME composition through validation and theme changes. */
@Composable
public fun LabInput(
    state: TextFieldState,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    helper: String? = null,
    error: String? = null,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    singleLine: Boolean = true,
    size: LabControlSize = LabControlSize.Medium,
    placeholder: String? = null,
    inputTransformation: InputTransformation? = null,
    onKeyboardAction: KeyboardActionHandler? = null,
    editorModifier: Modifier = Modifier,
    prefixContent: (@Composable () -> Unit)? = null,
    leading: (@Composable LabInputIconScope.() -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
) {
    val colors = LocalLabTheme.current.colors
    val focusManager = LocalFocusManager.current
    val interactions = remember { MutableInteractionSource() }
    val focused by interactions.collectIsFocusedAsState()
    val hovered by interactions.collectIsHoveredAsState()
    val metrics =
        when (size) {
            LabControlSize.Small -> LabComponents.InputS
            LabControlSize.Medium -> LabComponents.InputM
            LabControlSize.Large -> LabComponents.InputL
        }
    val shape = RoundedCornerShape((if (singleLine) metrics.radius else LabComponents.InputM.radius).dp)
    // Caption and editor share the start of the center content. The authored
    // leading slot is 32 dp with an icon, 16 dp without one; center adds 4 dp.
    val contentStart = when {
        leading != null -> LabComponents.InputAdornmentWidth + LabComponents.InputLabelPaddingX
        singleLine -> metrics.paddingX + LabComponents.InputLabelPaddingX
        else -> LabComponents.TextareaPaddingStart
    }
    val contentEnd = if (singleLine) metrics.paddingX else LabComponents.TextareaPaddingEnd
    val contentTop = if (singleLine) metrics.paddingY else LabComponents.TextareaPaddingTop
    val contentBottom = if (singleLine) metrics.paddingY else LabComponents.TextareaPaddingBottom
    val minimumHeight = if (singleLine) metrics.height else LabComponents.TextareaHeight
    val border =
        colors[
            when {
                !enabled -> if (singleLine) "border-base" else "border-soft"
                error != null -> "border-danger"
                focused -> "border-focus"
                hovered -> "border-strong"
                else -> "border-base"
            }]
    val caption =
        LabType.caption()
            .withTypography(
                color =
                    colors[
                        when {
                            !enabled -> if (singleLine) "label-tertiary" else "label-quaternary"
                            !singleLine && (error != null || focused || state.text.isNotEmpty()) -> "label-primary"
                            error != null -> "label-danger"
                            focused -> "label-accent"
                            else -> "label-secondary"
                        }],
                fontSize = LabComponents.InputLabelFontSize.sp,
                lineHeight = LabComponents.InputLabelLineHeight.sp,
                fontWeight = FontWeight(LabComponents.InputLabelFontWeight.toInt()),
                letterSpacing = 0.sp,
            )
    val labelStyle = if (singleLine) caption else caption.copy(
        fontSize = LabComponents.TextareaLabelFontSize.sp,
        lineHeight = LabComponents.TextareaLabelLineHeight.sp,
    )
    val leadingScope = LabInputIconScope(caption.color, LabComponents.InputAdornmentIconSize.dp)
    val body =
        LabType.body()
            .withTypography(
                color = colors[if (enabled) "label-primary"
                    else if (singleLine) "label-tertiary" else "label-quaternary"],
                fontSize = metrics.fontSize.sp,
                lineHeight = metrics.lineHeight.sp,
                fontWeight = FontWeight(metrics.fontWeight.toInt()),
                letterSpacing = metrics.letterSpacing.sp,
            )
    val measurer = rememberTextMeasurer()
    val authoredLabel = usesAuthoredTextMetrics(labelStyle.fontFamily)
    val overhang = with(LocalDensity.current) { LabComponents.InputLabelOverhang.sp.toDp() }
    Column(
        modifier.padding(top = overhang),
        verticalArrangement = Arrangement.spacedBy(LabComponents.InputHelperGap.dp),
    ) {
        BoxWithConstraints {
            val labelLayout = measurer.measure(
                label,
                labelStyle,
                constraints = Constraints(maxWidth = with(LocalDensity.current) {
                    (constraints.maxWidth - contentStart.dp.roundToPx() - contentEnd.dp.roundToPx())
                        .coerceAtLeast(0)
                }),
            )
            // The first line keeps its authored notch. Additional lines reserve space
            // inside the outline before the editor, without changing single-line geometry.
            val extraLabelHeight = with(LocalDensity.current) {
                (if (authoredLabel && !hasTallerTextMetrics(labelStyle, labelLayout.lineCount, labelLayout.size.height))
                    authoredLineHeight(labelStyle) * (labelLayout.lineCount - 1)
                    else labelLayout.lastBaseline - labelLayout.firstBaseline).toDp()
            }
            BasicTextField(
                state = state,
                enabled = enabled,
                readOnly = readOnly,
                inputTransformation = inputTransformation,
                onKeyboardAction = onKeyboardAction,
                lineLimits =
                    if (singleLine) TextFieldLineLimits.SingleLine
                    else TextFieldLineLimits.MultiLine(minHeightInLines = LabComponents.TextareaRows.toInt()),
                keyboardOptions = keyboardOptions,
                interactionSource = interactions,
                textStyle = body,
                cursorBrush = SolidColor(colors["label-accent"]),
                modifier =
                    Modifier.fillMaxWidth().then(editorModifier)
                        .onPreviewKeyEvent { event ->
                            if (event.key == Key.Tab && event.type == KeyEventType.KeyDown) {
                                focusManager.moveFocus(
                                    if (event.isShiftPressed) FocusDirection.Previous
                                    else FocusDirection.Next
                                )
                                true
                            } else false
                        }
                        .drawWithCache {
                            val padding = contentStart.dp.toPx()
                            val labelPadding = LabComponents.InputLabelPaddingX.dp.toPx()
                            val labelWidth = ceil(labelLayout.getLineRight(0) - labelLayout.getLineLeft(0))
                            val labelLeft = if (layoutDirection == LayoutDirection.Ltr) padding
                                else this.size.width - padding - labelWidth
                            val outline = shape.createOutline(this.size, layoutDirection, this)
                            val stroke = LabComponents.InputStrokeWidth.dp.toPx()
                            onDrawWithContent {
                                drawContent()
                                // The notch reveals the actual material beneath the input; no
                                // painted patch.
                                clipRect(
                                    left = labelLeft - labelPadding,
                                    top = -stroke,
                                    right = labelLeft + labelWidth + labelPadding,
                                    bottom = stroke,
                                    clipOp = ClipOp.Difference,
                                ) {
                                    drawOutline(outline, border, style = Stroke(stroke))
                                }
                            }
                        }
                        .defaultMinSize(minHeight = minimumHeight.dp + extraLabelHeight)
                        .padding(
                            start = if (leading == null) contentStart.dp else 0.dp,
                            end = contentEnd.dp,
                            top = contentTop.dp + extraLabelHeight,
                            bottom = contentBottom.dp,
                        )
                        .semantics {
                            contentDescription = label
                            if (error != null) error(error)
                        },
                decorator = { innerTextField ->
                    Column(verticalArrangement = Arrangement.spacedBy(LabComponents.InputHelperGap.dp)) {
                        if (prefixContent != null) Box(
                            Modifier.padding(start = if (leading == null) 0.dp else contentStart.dp),
                        ) { prefixContent() }
                        Row(verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(LabComponents.InputHelperGap.dp)) {
                            Row(
                                Modifier.weight(1f),
                                verticalAlignment = if (singleLine) Alignment.CenterVertically else Alignment.Top,
                            ) {
                                if (leading != null) Box(
                                    Modifier.width(LabComponents.InputAdornmentWidth.dp)
                                        .defaultMinSize(minHeight = metrics.contentHeight.dp)
                                        .padding(start = LabComponents.InputAdornmentPaddingOuter.dp,
                                            end = LabComponents.InputAdornmentPaddingInner.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Box(Modifier.size(leadingScope.size), contentAlignment = Alignment.Center) {
                                        leadingScope.leading()
                                    }
                                }
                                Box(
                                    Modifier.weight(1f)
                                        .padding(start = if (leading == null) 0.dp else LabComponents.InputLabelPaddingX.dp)
                                        .defaultMinSize(minHeight = metrics.contentHeight.dp),
                                    contentAlignment = if (singleLine) Alignment.CenterStart else Alignment.TopStart,
                                ) {
                                    if (state.text.isEmpty() && placeholder != null)
                                        LabText(
                                            placeholder,
                                            Modifier.clearAndSetSemantics {},
                                            style = body.copy(color = colors[
                                                if (!enabled && !singleLine) "label-quaternary" else "label-tertiary"]),
                                        )
                                    innerTextField()
                                }
                            }
                            trailing?.invoke()
                        }
                    }
                },
            )
            LabText(
                label,
                Modifier.offset(y = -overhang)
                    .padding(start = contentStart.dp, end = contentEnd.dp)
                    .clearAndSetSemantics {},
                style = labelStyle,
            )
        }
        val explanation = error ?: helper
        if (explanation != null)
            LabText(
                explanation,
                Modifier.padding(horizontal = LabComponents.InputHelperPaddingX.dp)
                    .then(
                        if (error != null) Modifier.semantics { liveRegion = LiveRegionMode.Polite }
                        else Modifier
                    ),
                style =
                    caption.copy(
                        color = colors[when {
                            !enabled && !singleLine -> "label-quaternary"
                            error != null -> "label-danger"
                            else -> "label-secondary"
                        }]
                    ),
            )
    }
}
