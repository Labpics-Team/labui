package pics.lab.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Canvas as ImageCanvas
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt

@Immutable
public data class LabColorPickerStrings(
    public val title: String = "Colors", public val grid: String = "Grid", public val spectrum: String = "Spectrum", public val sliders: String = "Sliders",
    public val model: String = "Color model", public val hue: String = "Hue", public val saturation: String = "Saturation", public val brightness: String = "Brightness",
    public val lightness: String = "Lightness", public val chroma: String = "Chroma", public val red: String = "Red", public val green: String = "Green", public val blue: String = "Blue",
    public val opacity: String = "Opacity", public val close: String = "Close color editor", public val eyedrop: String = "Pick a screen color",
    public val p3: String = "Show P3", public val rec2020: String = "Show Rec. 2020", public val outside: String = "Outside sRGB; the original color is preserved.",
    public val invalid: String = "Enter a valid color.",
) {
    public companion object {
        public val English: LabColorPickerStrings = LabColorPickerStrings()
        public val Russian: LabColorPickerStrings = LabColorPickerStrings("Цвета", "Палитра", "Спектр", "Ползунки", "Модель цвета", "Тон", "Насыщенность", "Яркость",
            "Светлота", "Цветность", "Красный", "Зелёный", "Синий", "Непрозрачность", "Закрыть редактор цвета", "Выбрать цвет с экрана", "Показать P3", "Показать Rec. 2020", "Цвет выходит за sRGB; значение сохранено.", "Введите допустимый цвет.")
    }
}
private fun number(value: Float): String = ((value * 100).roundToInt() / 100f).toString().removeSuffix(".0")
private fun maxima(model: LabColorModel, value: LabColorValue): List<Float> = when (model) {
    LabColorModel.Lch -> listOf(100f, maxOf(150f, kotlin.math.ceil(value.channels(model)[1])), 360f)
    LabColorModel.Rgb, LabColorModel.Hex -> listOf(255f, 255f, 255f)
    else -> listOf(360f, 100f, 100f)
}
private fun labels(model: LabColorModel, text: LabColorPickerStrings): List<String> = when (model) {
    LabColorModel.Lch -> listOf(text.lightness, text.chroma, text.hue)
    LabColorModel.Rgb, LabColorModel.Hex -> listOf(text.red, text.green, text.blue)
    LabColorModel.Hsl -> listOf(text.hue, text.saturation, text.lightness)
    LabColorModel.Hsb -> listOf(text.hue, text.saturation, text.brightness)
}

/** The authored 390 px panel. Model/view changes preserve the supplied color.
 * Native eye sampling is an optional platform action; no screen-capture permission is requested.
 */
@Composable
public fun LabColorPicker(
    value: LabColorValue,
    onValueChange: (LabColorValue) -> Unit,
    modifier: Modifier = Modifier,
    model: LabColorModel? = null,
    defaultModel: LabColorModel = LabColorModel.Hsb,
    onModelChange: ((LabColorModel) -> Unit)? = null,
    view: LabColorView? = null,
    defaultView: LabColorView = LabColorView.Spectrum,
    onViewChange: ((LabColorView) -> Unit)? = null,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    label: String? = null,
    strings: LabColorPickerStrings = LabColorPickerStrings.English,
    onClose: (() -> Unit)? = null,
    onEyeDrop: (() -> Unit)? = null,
    material: LabMaterial = LabMaterial.Acrylic,
) {
    var localModel by remember { mutableStateOf(defaultModel) }; val currentModel = model ?: localModel
    var localView by remember { mutableStateOf(defaultView) }; val currentView = view ?: localView
    var showP3 by remember { mutableStateOf(false) }; var showRec2020 by remember { mutableStateOf(false) }; var invalid by remember { mutableStateOf(false) }
    val interactive = enabled && !readOnly; val colors = LocalLabTheme.current.colors
    val request: (LabColorValue) -> Unit = { if (interactive) { invalid = false; onValueChange(it) } }
    val channels = value.channels(currentModel); val limits = maxima(currentModel, value); val names = labels(currentModel, strings)
    val shape = RoundedCornerShape(LabComponents.ColorPickerRadius.dp)
    LabSurface(LabComponents.ColorPickerMaterial, modifier.widthIn(max = LabComponents.ColorPickerWidth.dp).fillMaxWidth(), material, shape) {
        Column(Modifier.padding(LabComponents.ColorPickerPadding.dp), verticalArrangement = Arrangement.spacedBy(LabComponents.ColorPickerGap.dp)) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                ColorPickerIcon(LabComponents.ColorPickerGlyphsEyedropSvg, strings.eyedrop, interactive && onEyeDrop != null,
                    colors[LabComponents.ColorPickerRolesAction]) { onEyeDrop?.invoke() }
                LabText(label ?: strings.title, Modifier.weight(1f), style = LabType.body().copy(textAlign = TextAlign.Center))
                if (onClose != null) ColorPickerIcon(LabComponents.ColorPickerGlyphsCloseSvg, strings.close, enabled,
                    colors[LabComponents.ColorPickerRolesSecondary], onClose) else Spacer(Modifier.size(LabComponents.ColorPickerIcon.dp))
            }
            LabSegmentedControl(currentView.name, { next -> val chosen = LabColorView.valueOf(next); if (view == null) localView = chosen; onViewChange?.invoke(chosen) },
                listOf(LabSegmentedItem("Grid", strings.grid), LabSegmentedItem("Spectrum", strings.spectrum), LabSegmentedItem("Sliders", strings.sliders)),
                Modifier.fillMaxWidth(), enabled = enabled, label = label ?: strings.title)
            if (currentView == LabColorView.Grid) {
                Column(Modifier.clip(RoundedCornerShape(LabComponents.ColorPickerAreaRadius.dp))) {
                    LabComponents.ColorPickerPalette.chunked(LabComponents.ColorPickerColumns.toInt()).forEach { row ->
                        Row { row.forEach { swatch ->
                            val chosen = value.toHex(false) == swatch
                            Box(Modifier.weight(1f).aspectRatio(1f).background(LabColorValue.fromHex(swatch)!!.toColor())
                                .then(if (chosen) Modifier.border(LabComponents.ColorPickerThumbStroke.dp, colors[LabComponents.ColorPickerRolesThumb], RoundedCornerShape(LabComponents.ColorPickerAreaRadius.dp)) else Modifier)
                                .clickable(enabled = interactive, role = Role.Button) { request(LabColorValue.fromHex(swatch)!!.copy(alpha = value.alpha)) }
                                .semantics { contentDescription = swatch; selected = chosen })
                        } }
                    }
                }
            }
            if (currentView == LabColorView.Spectrum) {
                if (currentModel == LabColorModel.Lch) {
                    Column(Modifier.fillMaxWidth().aspectRatio(1f), verticalArrangement = Arrangement.spacedBy(LabComponents.ColorPickerGraphGap.dp)) {
                        ColorPlane(value, true, true, showP3, showRec2020, strings, interactive, Modifier.fillMaxWidth().weight(1f), request)
                        ColorPlane(value, true, false, showP3, showRec2020, strings, interactive, Modifier.fillMaxWidth().weight(1f), request)
                    }
                } else ColorPlane(value, false, currentModel == LabColorModel.Hsl, false, false, strings, interactive, Modifier.fillMaxWidth().aspectRatio(1f), request)
            }
            val rows = if (currentView == LabColorView.Sliders) (0..2).toList() else if (currentView == LabColorView.Spectrum) listOf(if (currentModel == LabColorModel.Lch) 2 else 0) else emptyList()
            rows.forEach { index ->
                val sliderModel = if (currentView == LabColorView.Sliders || currentModel == LabColorModel.Lch) currentModel else LabColorModel.Hsb
                val rowValues = value.channels(sliderModel); val max = maxima(sliderModel, value)[index]
                val gradient = remember(value, sliderModel, index) { (0..12).map { value.withChannel(sliderModel, index, max * it / 12).toColor() } }
                ColorChannelRow(labels(sliderModel, strings)[index], rowValues[index], max, gradient, value.toColor(), interactive, enabled, readOnly) { request(value.withChannel(sliderModel, index, it)) }
            }
            ColorChannelRow(strings.opacity, value.alpha * 100, 100f, listOf(value.copy(alpha = 0f).toColor(), value.copy(alpha = 1f).toColor()), value.toColor(), interactive, enabled, readOnly) { request(value.copy(alpha = it / 100)) }
            Box(Modifier.fillMaxWidth().height(LabComponents.ColorPickerStroke.dp).background(colors[LabComponents.ColorPickerRolesBorder]))
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LabComponents.ColorPickerFieldGap.dp)) {
                LabSelect(listOf(currentModel.name), { selected -> selected.firstOrNull()?.let { val chosen = LabColorModel.valueOf(it); if (model == null) localModel = chosen; onModelChange?.invoke(chosen) } },
                    LabColorModel.entries.map { LabSelectItem(it.name, it.name.uppercase()) }, strings.model, Modifier.width(LabComponents.ColorPickerModelWidth.dp), size = LabControlSize.Small, enabled = enabled, showLabel = false)
                if (currentModel == LabColorModel.Hex || currentModel == LabColorModel.Lch) {
                    val text = if (currentModel == LabColorModel.Hex) value.toHex(false) else "lch(${number(channels[0])} ${number(channels[1])} ${number(channels[2])})"
                    ColorTextField(text, currentModel.name.uppercase(), enabled, readOnly, Modifier.weight(1f).height(LabComponents.ColorPickerFieldHeight.dp), numeric = false) { input ->
                        val next = if (currentModel == LabColorModel.Hex) LabColorValue.fromHex(input) else parseLch(input)
                        val explicitAlpha = input.contains('/') || (currentModel == LabColorModel.Hex && input.removePrefix("#").length in listOf(4, 8))
                        if (next == null) invalid = true else request(if (explicitAlpha) next else next.copy(alpha = value.alpha))
                    }
                } else names.forEachIndexed { index, name ->
                    Column(Modifier.weight(1f).height(LabComponents.ColorPickerFieldHeight.dp).background(colors[LabComponents.ColorPickerRolesField], RoundedCornerShape(LabComponents.ColorPickerFieldRadius.dp)).padding(4.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        LabText(name, style = LabType.caption().copy(fontSize = 10.sp, lineHeight = 12.sp))
                        ColorTextField(number(channels[index]), name, enabled, readOnly, Modifier.fillMaxWidth().weight(1f)) { text ->
                            text.toFloatOrNull()?.takeIf { it.isFinite() && it in 0f..limits[index] }?.let { request(value.withChannel(currentModel, index, it)) }
                        }
                    }
                }
            }
            if (currentModel == LabColorModel.Lch) {
                Box(Modifier.fillMaxWidth().height(LabComponents.ColorPickerStroke.dp).background(colors[LabComponents.ColorPickerRolesBorder]))
                LabSwitch(showP3, { showP3 = it }, label = strings.p3, enabled = enabled)
                LabSwitch(showRec2020, { showRec2020 = it }, label = strings.rec2020, enabled = enabled)
            }
            if (!value.inGamut(LabColorGamut.Srgb)) LabText(strings.outside, style = LabType.caption())
            if (invalid) LabText(strings.invalid, Modifier.semantics { liveRegion = LiveRegionMode.Polite; error(strings.invalid) }, style = LabType.caption().copy(color = colors["label-danger"]))
        }
    }
}

@Composable
private fun ColorPickerIcon(svg: String, label: String, enabled: Boolean, color: Color, onClick: () -> Unit) {
    val paths = remember(svg) { Regex("<path[^>]* d=\"([^\"]+)\"").findAll(svg).map { PathParser().parsePathString(it.groupValues[1]).toPath() }.toList() }
    Canvas(Modifier.size(LabComponents.ColorPickerIcon.dp).clickable(enabled = enabled, role = Role.Button, onClick = onClick).semantics { contentDescription = label }) {
        scale(size.width / LabComponents.ColorPickerIcon, size.height / LabComponents.ColorPickerIcon, Offset.Zero) { paths.forEach { drawPath(it, if (enabled) color else color.copy(alpha = .3f)) } }
    }
}

@Composable
private fun ColorTextField(value: String, label: String, enabled: Boolean, readOnly: Boolean, modifier: Modifier, numeric: Boolean = true, commit: (String) -> Unit) {
    var draft by remember { mutableStateOf(value) }; var focused by remember { mutableStateOf(false) }
    val focus = LocalFocusManager.current; val colors = LocalLabTheme.current.colors
    LaunchedEffect(value) { if (!focused) draft = value }
    BasicTextField(draft, { draft = it }, modifier.background(colors[LabComponents.ColorPickerRolesField], RoundedCornerShape(LabComponents.ColorPickerValueRadius.dp))
        .padding(horizontal = LabComponents.ColorPickerFieldGap.dp).onFocusChanged { state ->
            if (focused && !state.isFocused && enabled && !readOnly) { if (draft != value) commit(draft); draft = value }
            focused = state.isFocused
        }.semantics { contentDescription = label }, enabled = enabled, readOnly = readOnly, singleLine = true,
        textStyle = LabType.body().copy(textAlign = TextAlign.Center, color = colors[LabComponents.ColorPickerRolesLabel]),
        cursorBrush = SolidColor(colors[LabComponents.ColorPickerRolesAction]),
        keyboardOptions = KeyboardOptions(keyboardType = if (numeric) KeyboardType.Decimal else KeyboardType.Text, imeAction = ImeAction.Done),
        keyboardActions = KeyboardActions(onDone = { focus.clearFocus() }),
        decorationBox = { inner -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { inner() } })
}

@Composable
private fun ColorChannelRow(label: String, value: Float, maximum: Float, gradient: List<Color>, thumb: Color, interactive: Boolean,
    enabled: Boolean, readOnly: Boolean, change: (Float) -> Unit) {
    val colors = LocalLabTheme.current.colors
    Column(verticalArrangement = Arrangement.spacedBy(LabComponents.ColorPickerLabelGap.dp)) {
        LabText(label, style = LabType.caption().copy(fontSize = LabComponents.ColorPickerLabelFontSize.sp, lineHeight = LabComponents.ColorPickerLabelLineHeight.sp, fontWeight = FontWeight(LabComponents.ColorPickerFontWeight.toInt())))
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LabComponents.ColorPickerSliderGap.dp)) {
            val latest by rememberUpdatedState(change)
            Canvas(Modifier.weight(1f).height(LabComponents.ColorPickerTrack.dp).clip(RoundedCornerShape(100))
                .semantics { contentDescription = label; progressBarRangeInfo = ProgressBarRangeInfo(value.coerceIn(0f, maximum), 0f..maximum); if (!interactive) disabled(); setProgress { if (interactive) { latest(it.coerceIn(0f, maximum)); true } else false } }
                .onPreviewKeyEvent { event ->
                    if (!interactive || event.type != KeyEventType.KeyDown) false else {
                        val step = if (event.isShiftPressed) 10f else 1f
                        val next = when (event.key) { Key.DirectionRight, Key.DirectionUp -> value + step; Key.DirectionLeft, Key.DirectionDown -> value - step; Key.MoveHome -> 0f; Key.MoveEnd -> maximum; else -> null }
                        if (next == null) false else { latest(next.coerceIn(0f, maximum)); true }
                    }
                }.focusable(enabled = enabled).pointerInput(interactive, maximum) {
                    if (interactive) awaitEachGesture {
                        val down = awaitFirstDown(); val inset = size.height / 2f
                        fun update(position: Offset) { latest(((position.x - inset) / (size.width - inset * 2).coerceAtLeast(1f)).coerceIn(0f, 1f) * maximum) }
                        update(down.position); down.consume()
                        do { val event = awaitPointerEvent(); val point = event.changes.firstOrNull { it.id == down.id } ?: break; if (point.pressed) { update(point.position); point.consume() } } while (event.changes.any { it.pressed })
                    }
                }) {
                drawRoundRect(Brush.horizontalGradient(gradient), cornerRadius = androidx.compose.ui.geometry.CornerRadius(size.height / 2))
                drawRoundRect(colors[LabComponents.ColorPickerRolesBorder], cornerRadius = androidx.compose.ui.geometry.CornerRadius(size.height / 2), style = Stroke(LabComponents.ColorPickerStroke.dp.toPx()))
                val center = Offset(size.height / 2 + (size.width - size.height) * (value / maximum).coerceIn(0f, 1f), size.height / 2)
                drawCircle(thumb, LabComponents.ColorPickerThumb.dp.toPx() / 2, center)
                drawCircle(colors[LabComponents.ColorPickerRolesThumb], (LabComponents.ColorPickerThumb - LabComponents.ColorPickerThumbStroke).dp.toPx() / 2, center, style = Stroke(LabComponents.ColorPickerThumbStroke.dp.toPx()))
            }
            ColorTextField(number(value), label, enabled, readOnly, Modifier.width(LabComponents.ColorPickerValueWidth.dp).height(LabComponents.ColorPickerTrack.dp)) { text -> text.toFloatOrNull()?.takeIf { it.isFinite() && it in 0f..maximum }?.let(change) }
        }
    }
}

private fun parseLch(text: String): LabColorValue? {
    val match = Regex("lch\\(\\s*([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)(?:\\s*/\\s*([\\d.]+))?\\s*\\)", RegexOption.IGNORE_CASE).matchEntire(text.trim()) ?: return null
    return runCatching { LabColorValue(LabColorSpace.Lch, match.groupValues[1].toFloat(), match.groupValues[2].toFloat(), match.groupValues[3].toFloat(), match.groupValues[4].takeIf { it.isNotEmpty() }?.toFloat() ?: 1f) }.getOrNull()
}

@Composable
private fun ColorPlane(value: LabColorValue, lch: Boolean, firstPlane: Boolean, showP3: Boolean, showRec2020: Boolean,
    strings: LabColorPickerStrings, interactive: Boolean, modifier: Modifier, change: (LabColorValue) -> Unit) {
    val model = if (lch) LabColorModel.Lch else if (firstPlane) LabColorModel.Hsl else LabColorModel.Hsb
    val channels = value.channels(model); val maxX = if (lch && !firstPlane) 360f else 100f; val maxY = if (lch) 150f else 100f
    val x = if (lch) channels[if (firstPlane) 0 else 2] else channels[1]
    val y = if (lch) channels[1] else channels[2]
    val label = if (lch) "${if (firstPlane) strings.lightness else strings.hue} / ${strings.chroma}" else "${strings.saturation} / ${if (firstPlane) strings.lightness else strings.brightness}"
    val latest by rememberUpdatedState(value); val onChange by rememberUpdatedState(change)
    fun point(x: Float, y: Float): LabColorValue {
        val current = latest.channels(model)
        return if (lch) LabColorValue.fromChannels(model, if (firstPlane) x else current[0], y, if (firstPlane) current[2] else x, latest.alpha)
        else LabColorValue.fromChannels(model, current[0], x, y, latest.alpha)
    }
    val fixed = if (lch) channels[if (firstPlane) 2 else 0] else channels[0]
    val bitmap = remember(model, firstPlane, fixed, showP3, showRec2020) {
        val width = 172; val height = if (lch) 84 else 172
        val image = ImageBitmap(width, height); val canvas = ImageCanvas(image); val paint = Paint()
        val gamut = if (showRec2020) LabColorGamut.Rec2020 else if (showP3) LabColorGamut.DisplayP3 else LabColorGamut.Srgb
        for (row in 0 until height) for (column in 0 until width) {
            val a = column.toFloat() / (width - 1) * maxX; val b = (1 - row.toFloat() / (height - 1)) * maxY
            val sample = if (lch) LabColorValue.fromChannels(model, if (firstPlane) a else fixed, b, if (firstPlane) fixed else a, 1f)
                else LabColorValue.fromChannels(model, fixed, a, b, 1f)
            if (!lch || sample.inGamut(gamut)) {
                paint.color = sample.toColor(if (lch) LabColorGamut.DisplayP3 else LabColorGamut.Srgb)
                canvas.drawRect(Rect(column.toFloat(), row.toFloat(), column + 1f, row + 1f), paint)
            }
        }
        image
    }
    val colors = LocalLabTheme.current.colors
    Canvas(modifier.clip(RoundedCornerShape(LabComponents.ColorPickerAreaRadius.dp)).background(colors["bg-static-light"])
        .semantics {
            contentDescription = label; stateDescription = "${number(x)}, ${number(y)}"
            progressBarRangeInfo = ProgressBarRangeInfo(x.coerceIn(0f, maxX), 0f..maxX)
            if (!interactive) disabled()
            setProgress { if (interactive) { onChange(point(it.coerceIn(0f, maxX), y)); true } else false }
        }.onPreviewKeyEvent { event ->
            if (!interactive || event.type != KeyEventType.KeyDown) false else {
                val step = if (event.isShiftPressed) 10f else 1f
                val next = when (event.key) {
                    Key.DirectionLeft -> x - step to y; Key.DirectionRight -> x + step to y
                    Key.DirectionUp -> x to y + step; Key.DirectionDown -> x to y - step
                    Key.MoveHome -> 0f to y; Key.MoveEnd -> maxX to y
                    Key.PageUp -> x to y + 10; Key.PageDown -> x to y - 10
                    else -> null
                }
                if (next == null) false else { onChange(point(next.first.coerceIn(0f, maxX), next.second.coerceIn(0f, maxY))); true }
            }
        }.focusable(enabled = interactive).pointerInput(interactive, model, firstPlane) {
            if (interactive) awaitEachGesture {
                val down = awaitFirstDown()
                fun update(position: Offset) { onChange(point((position.x / size.width.coerceAtLeast(1)).coerceIn(0f, 1f) * maxX, (1 - position.y / size.height.coerceAtLeast(1)).coerceIn(0f, 1f) * maxY)) }
                update(down.position); down.consume()
                do { val event = awaitPointerEvent(); val pointer = event.changes.firstOrNull { it.id == down.id } ?: break; if (pointer.pressed) { update(pointer.position); pointer.consume() } } while (event.changes.any { it.pressed })
            }
        }) {
        drawImage(bitmap, dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt()))
        val center = Offset((x / maxX).coerceIn(0f, 1f) * size.width, (1 - y / maxY).coerceIn(0f, 1f) * size.height)
        drawCircle(value.copy(alpha = 1f).toColor(), LabComponents.ColorPickerThumb.dp.toPx() / 2, center)
        drawCircle(colors[LabComponents.ColorPickerRolesThumb], (LabComponents.ColorPickerThumb - LabComponents.ColorPickerThumbStroke).dp.toPx() / 2, center, style = Stroke(LabComponents.ColorPickerThumbStroke.dp.toPx()))
        drawRoundRect(colors[LabComponents.ColorPickerRolesBorder], cornerRadius = androidx.compose.ui.geometry.CornerRadius(LabComponents.ColorPickerAreaRadius.dp.toPx()), style = Stroke(LabComponents.ColorPickerStroke.dp.toPx()))
    }
}
