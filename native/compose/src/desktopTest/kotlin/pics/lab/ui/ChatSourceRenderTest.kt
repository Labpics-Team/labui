package pics.lab.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.jetbrains.skia.Bitmap
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.test.*

/** Independent geometry oracle: Figma Chats / Additional, Status and Chat-bubble. */
class ChatSourceRenderTest {
    private fun nodes(scene: ImageComposeScene): List<SemanticsNode> {
        fun walk(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::walk)
        return scene.semanticsOwners.flatMap { walk(it.rootSemanticsNode) }
    }
    private fun text(scene: ImageComposeScene, value: String) = nodes(scene).single {
        it.config.getOrNull(SemanticsProperties.Text)?.singleOrNull()?.text == value
    }
    private fun label(scene: ImageComposeScene, value: String) = nodes(scene).single {
        it.config.getOrNull(SemanticsProperties.ContentDescription)?.singleOrNull() == value
    }
    private fun settle(scene: ImageComposeScene, ready: AtomicBoolean): ByteArray {
        var previous: ByteArray? = null; var equal = 0
        repeat(120) {
            val bytes = scene.render().use { it.encodeToData()!!.use { data -> data.bytes } }
            equal = if (ready.get() && previous?.contentEquals(bytes) == true) equal + 1 else 0
            if (equal >= 3) return bytes
            previous = bytes; Thread.sleep(10)
        }
        error("Chat source scene did not settle")
    }
    private fun render(name: String, theme: LabThemeState, direction: LayoutDirection = LayoutDirection.Ltr,
        scale: Float = 1f, width: Int = 400, height: Int = 640,
        content: @Composable () -> Unit, check: (ImageComposeScene, Bitmap) -> Unit) {
        val ready = AtomicBoolean(false)
        val scene = ImageComposeScene(width, height, Density(1f, scale)) {
            val font = labFontFamily(); val resolver = LocalFontFamilyResolver.current
            LaunchedEffect(font) { resolver.preload(font); ready.set(true) }
            CompositionLocalProvider(LocalLayoutDirection provides direction) { LabTheme(theme, font) { content() } }
        }
        try {
            val bytes = settle(scene, ready)
            File("build/chat-source-render").apply { mkdirs() }.resolve("$name.png").writeBytes(bytes)
            scene.render().use { image -> Bitmap.makeFromImage(image).use { bitmap -> check(scene, bitmap) } }
        } finally { scene.close() }
    }
    private fun theme(appearance: LabAppearance = LabAppearance.Light, contrast: Boolean = false) =
        LabPreferences(appearance = appearance, increasedContrast = contrast, reducedMotion = true).let { LabThemeState(initialLabColors(it), it) }
    private fun closeColor(expected: Color, actual: Int, message: String) {
        val color = expected.toArgb()
        for (shift in listOf(0, 8, 16, 24)) assertTrue(abs(((color ushr shift) and 255) - ((actual ushr shift) and 255)) <= 1, message)
    }
    private fun countColor(bitmap: Bitmap, bounds: Rect, color: Color, tolerance: Int = 0): Int =
        (bounds.top.roundToInt() until bounds.bottom.roundToInt()).sumOf { y ->
            (bounds.left.roundToInt() until bounds.right.roundToInt()).count { x ->
                val actual = bitmap.getColor(x, y); val expected = color.toArgb()
                listOf(0, 8, 16, 24).all { shift -> abs(((actual ushr shift) and 255) - ((expected ushr shift) and 255)) <= tolerance }
            }
        }

    @Test fun quoteRetainsThumbnailBorderAndTextGeometryInBothDirectionsAndAtLargeText() {
        val thumbnailColor = Color(0xFF806090)
        for (appearance in LabAppearance.entries) for (direction in LayoutDirection.entries) for (scale in listOf(1f, 2f)) {
            val theme = theme(appearance)
            var thumbnail = Rect.Zero
            render("quote-${appearance.name}-$direction-$scale", theme, direction, scale, content = {
                Box(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp)) {
                    LabChatBubble("Message", Modifier.width(360.dp), author = "Signature", quote = LabChatQuote("Quote author", "Long quoted message retained for accessibility"),
                        color = LabChatBubbleColor.Orange, quotePreview = {
                            Box(Modifier.fillMaxSize().background(thumbnailColor).onGloballyPositioned { thumbnail = it.boundsInRoot() })
                        })
                }
            }) { scene, pixels ->
                val signature = text(scene, "Signature").boundsInRoot
                val author = text(scene, "Quote author").boundsInRoot
                val body = text(scene, "Long quoted message retained for accessibility").boundsInRoot
                val message = text(scene, "Message").boundsInRoot
                assertEquals(44f, thumbnail.width); assertEquals(44f, thumbnail.height)
                assertEquals(signature.bottom + 4f + 8f, thumbnail.top)
                assertEquals(thumbnail.top, author.top)
                assertEquals(author.bottom - 4f, body.top)
                assertEquals(24f * scale, author.height); assertEquals(24f * scale, body.height)
                assertEquals(body.bottom + 8f + 8f + 4f, message.top)
                val edge = if (direction == LayoutDirection.Ltr) thumbnail.left - 10 else thumbnail.right + 10
                val borderX = if (direction == LayoutDirection.Ltr) edge else edge - 1
                val tintX = if (direction == LayoutDirection.Ltr) thumbnail.left - 4 else thumbnail.right + 4
                val accent = theme.colors["chat-accent-orange"]
                closeColor(accent, pixels.getColor(borderX.roundToInt(), thumbnail.center.y.roundToInt()), "Reply start border must use the selected accent")
                closeColor(accent.copy(alpha = .12f).compositeOver(theme.colors["bg-primary"]),
                    pixels.getColor(tintX.roundToInt(), thumbnail.center.y.roundToInt()), "Reply fill must use the authored 12% tint")
                if (direction == LayoutDirection.Ltr) assertEquals(thumbnail.right + 8, author.left)
                else assertEquals(thumbnail.left - 8, author.right)
                assertTrue(countColor(pixels, author, theme.colors["chat-label-orange"]) > 8, "Readable author role must paint real glyphs")
            }
        }
    }

    @Test fun everyAuthoredColorPaintsItsOwnBorderAndSignatureInEveryTheme() {
        for (appearance in LabAppearance.entries) for (contrast in listOf(false, true)) {
            val theme = theme(appearance, contrast)
            val markers = mutableMapOf<LabChatBubbleColor, Rect>()
            render("palette-${appearance.name}-$contrast", theme, height = 1100, content = {
                Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    for (color in LabChatBubbleColor.entries) LabChatBubble("", Modifier.width(360.dp), author = color.name,
                        quote = LabChatQuote("Author ${color.name}", "Message"), color = color,
                        quotePreview = { Box(Modifier.fillMaxSize().background(Color.Gray).onGloballyPositioned { markers[color] = it.boundsInRoot() }) })
                }
            }) { scene, pixels ->
                assertEquals(7, markers.size)
                for ((color, marker) in markers) {
                    val hue = color.name.lowercase()
                    closeColor(theme.colors["chat-accent-$hue"], pixels.getColor((marker.left - 10).roundToInt(), marker.center.y.roundToInt()), "$hue accent")
                    assertTrue(countColor(pixels, text(scene, color.name).boundsInRoot, theme.colors["chat-label-$hue"]) > 4, "$hue readable signature")
                }
            }
        }
    }

    private fun contrast(first: Color, second: Color): Double {
        val a = first.luminance().toDouble(); val b = second.luminance().toDouble()
        return (maxOf(a, b) + .05) / (minOf(a, b) + .05)
    }

    @Test fun deliveredUsesItsLocalPaintWhenGlobalInfoChanges() {
        val preferences = LabPreferences(increasedContrast = true)
        val authored = initialLabColors(preferences)
        val roles = kotlinx.coroutines.runBlocking { loadLabColorProgram(preferences) }.roles
        val paints = roles.associate { it.name to authored[it.name] } +
            ("label-info-primary" to authored["chat-status-sent"])
        val expected = paints.getValue("chat-status-received")
        assertNotEquals(paints.getValue("label-info-primary"), expected)
        val theme = LabThemeState(LabColorOutput(paints), preferences)
        render("status-rebranded-info", theme, height = 80, content = {
            LabChatBubble("Message", Modifier.width(320.dp), delivery = LabChatDelivery.Delivered, deliveryLabel = "Delivered")
        }) { scene, pixels ->
            val bounds = label(scene, "Delivered").boundsInRoot
            assertTrue(countColor(pixels, bounds, expected, tolerance = 3) > 0)
        }
    }

    @Test fun statusKeepsItsGeometryAndReadableColorsOnBothSurfacesAndWhiteMedia() {
        val mediaColor = Color.White
        val states = listOf(LabChatDelivery.Sent, LabChatDelivery.Delivered, LabChatDelivery.Read)
        for (appearance in LabAppearance.entries) for (increasedContrast in listOf(false, true)) for (direction in LayoutDirection.entries) {
            val theme = theme(appearance, increasedContrast)
            val media = mutableMapOf<LabChatDelivery, Rect>()
            val minima = mutableMapOf<String, Double>()
            render("status-${appearance.name}-$direction${if (increasedContrast) "-more" else ""}", theme, direction, height = 1000, content = {
                Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    for (state in states) {
                        for (flow in LabChatDirection.entries) LabChatBubble("Message", Modifier.width(360.dp), direction = flow,
                            timestamp = "12:34", delivery = state, deliveryLabel = "normal-$flow-$state")
                        LabChatBubble("", Modifier.width(360.dp), kind = LabChatContentKind.Content,
                            timestamp = "12:34", delivery = state, deliveryLabel = "overlay-$state",
                            media = { Box(Modifier.fillMaxWidth().height(100.dp).background(mediaColor).onGloballyPositioned { media[state] = it.boundsInRoot() }) })
                    }
                }
            }) { scene, pixels ->
                for (state in states) for (mode in listOf("normal-Incoming", "normal-Outgoing", "overlay")) {
                    val overlay = mode == "overlay"
                    val glyph = label(scene, "$mode-$state").boundsInRoot
                    val time = nodes(scene).single {
                        it.config.getOrNull(SemanticsProperties.Text)?.singleOrNull()?.text == "12:34" && abs(it.boundsInRoot.center.y - glyph.center.y) < .1f
                    }.boundsInRoot
                    assertEquals(16f, glyph.width); assertEquals(16f, glyph.height)
                    assertEquals(48f, time.width); assertEquals(16f, time.height)
                    if (direction == LayoutDirection.Ltr) assertEquals(time.right, glyph.left) else assertEquals(time.left, glyph.right)
                    val fill = if (overlay) theme.colors["chat-status-overlay-fill"].compositeOver(mediaColor)
                        else theme.colors[if (mode == "normal-Outgoing") "bg-secondary" else "bg-primary"]
                    val foreground = theme.colors[when {
                        overlay && state == LabChatDelivery.Sent -> "chat-status-overlay-sent"
                        overlay -> "label-static-light-primary"
                        state == LabChatDelivery.Sent -> LabComponents.ChatBubbleStatusRolesSent
                        else -> LabComponents.ChatBubbleStatusRolesReceived
                    }].compositeOver(fill)
                    val timePaint = theme.colors[if (overlay) "label-static-light-primary" else "label-secondary"].compositeOver(fill)
                    // Thin authored ticks have antialiased edges, including their darkest pixel.
                    assertTrue(countColor(pixels, glyph, foreground, tolerance = 3) > 0, "$state/$mode must use the authored foreground")
                    assertTrue(countColor(pixels, time, timePaint, tolerance = 3) > 0, "Timestamp foreground must appear in the actual render")
                    var actualFill = fill
                    if (overlay) {
                        val preview = media.getValue(state)
                        val left = minOf(time.left, glyph.left) - 8f
                        val right = maxOf(time.right, glyph.right) + 8f
                        assertEquals(80f, right - left)
                        assertEquals(preview.bottom - 4f, glyph.bottom + 8f)
                        if (direction == LayoutDirection.Ltr) assertEquals(preview.right - 4f, right) else assertEquals(preview.left + 4f, left)
                        actualFill = Color(pixels.getColor((left + 2).roundToInt(), glyph.center.y.roundToInt()))
                        closeColor(fill, actualFill.toArgb(), "Colors owns the composited overlay paint, including increased contrast")
                    } else {
                        actualFill = Color(pixels.getColor((time.left + 1).roundToInt(), time.top.roundToInt()))
                        closeColor(fill, actualFill.toArgb(), "Normal status must retain its incoming/outgoing surface")
                    }
                    // WCAG evaluates declared foregrounds against backgrounds, not antialiased fringe pixels.
                    val timeContrast = contrast(timePaint, actualFill)
                    val glyphContrast = contrast(foreground, actualFill)
                    minima["$mode/time"] = minOf(minima["$mode/time"] ?: Double.POSITIVE_INFINITY, timeContrast)
                    minima["$mode/glyph"] = minOf(minima["$mode/glyph"] ?: Double.POSITIVE_INFINITY, glyphContrast)
                    assertTrue(timeContrast >= if (increasedContrast) 7.0 else 4.5,
                        "$appearance/$increasedContrast/$mode: time contrast $timeContrast")
                    assertTrue(glyphContrast >= 3.0,
                        "$appearance/$increasedContrast/$mode/$state: meaningful glyph contrast $glyphContrast")
                }
                for (mode in listOf("normal-Incoming", "normal-Outgoing", "overlay")) {
                    for ((first, second) in listOf(LabChatDelivery.Sent to LabChatDelivery.Delivered, LabChatDelivery.Delivered to LabChatDelivery.Read)) {
                        val a = label(scene, "$mode-$first").boundsInRoot
                        val b = label(scene, "$mode-$second").boundsInRoot
                        val changedPixels = (0 until 16).sumOf { y -> (0 until 16).count { x ->
                            pixels.getColor(a.left.roundToInt() + x, a.top.roundToInt() + y) !=
                                pixels.getColor(b.left.roundToInt() + x, b.top.roundToInt() + y)
                        } }
                        assertTrue(changedPixels > 5,
                            "$appearance/$increasedContrast/$mode: $first and $second must remain visually distinct")
                    }
                }
            }
            println("Chat status $appearance/$increasedContrast/$direction: $minima")
        }
    }

    @Test fun contentAndContentedTextKeepSeparateMediaAndLinkKeepsMessageBeforePreview() {
        val theme = theme()
        val canvas = Color(0xFF8090A0)
        val mediaColor = Color(0xFF527D97)
        for (kind in listOf(LabChatContentKind.Content, LabChatContentKind.ContentedText, LabChatContentKind.Link)) {
            var media = Rect.Zero
            render("composition-$kind", theme, content = {
                Box(Modifier.fillMaxSize().background(canvas).padding(16.dp)) {
                    LabChatBubble("Message", Modifier.width(360.dp), kind = kind, direction = LabChatDirection.Outgoing,
                        author = "Signature", timestamp = "12:34", delivery = LabChatDelivery.Read,
                        mediaItems = listOf(LabChatMediaItem("image", LabChatMediaKind.Image, "Preview", aspectRatio = 2f)),
                        mediaPreview = { Box(Modifier.fillMaxSize().background(mediaColor).onGloballyPositioned { media = it.boundsInRoot() }) }) {
                        LabText("Caller content")
                    }
                }
            }) { scene, pixels ->
                val signature = text(scene, "Signature").boundsInRoot
                val message = text(scene, "Message").boundsInRoot
                val caller = text(scene, "Caller content").boundsInRoot
                val time = text(scene, "12:34").boundsInRoot
                assertEquals(media.width / 2f, media.height, .5f)
                when (kind) {
                    LabChatContentKind.Content -> {
                        assertEquals(signature.bottom + 1, media.top, "Signature-only Additional has no reply bottom padding")
                        assertEquals(media.bottom + 1, message.top)
                        assertTrue(caller.top >= message.bottom)
                        assertTrue(time.bottom < media.bottom && time.top > media.top)
                        closeColor(canvas, pixels.getColor((media.right + 2).roundToInt(), (media.bottom - 6).roundToInt()), "Content must not draw a bubble tail")
                        closeColor(canvas, pixels.getColor((media.left + 2).roundToInt(), (media.top + 2).roundToInt()), "Media outer top radius must be16")
                    }
                    LabChatContentKind.ContentedText -> {
                        assertEquals(signature.bottom + 1, media.top)
                        assertEquals(media.bottom + 1 + 12, message.top)
                        assertTrue(time.top >= caller.bottom)
                        closeColor(theme.colors["bg-secondary"], pixels.getColor((media.left + 4).roundToInt(), (media.bottom + 3).roundToInt()), "Joined text surface has square top corners")
                        closeColor(mediaColor, pixels.getColor((media.left + 4).roundToInt(), (media.bottom - 2).roundToInt()), "Joined media does not have rounded16 bottom corners")
                    }
                    LabChatContentKind.Link -> {
                        assertTrue(message.bottom < caller.top)
                        assertEquals(caller.bottom + 12, media.top)
                        assertTrue(time.top > media.bottom)
                        val edge = caller.left - 12
                        closeColor(theme.colors["chat-accent-blue"], pixels.getColor(edge.roundToInt(), caller.center.y.roundToInt()), "Link preview start border")
                    }
                    else -> error("Unexpected scenario")
                }
            }
        }
    }

    @Test fun mediaRetainsAllAuthoredRatiosAndWideVideoHasRoomForLargeTextControls() {
        val theme = theme()
        for (ratio in listOf(.5f, 9f / 16f, .75f, 1f, 4f / 3f, 16f / 9f, 2f, 3f)) {
            var size = IntSize.Zero
            render("ratio-$ratio", theme, width = 320, height = 700, content = {
                Box(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp)) {
                    LabChatBubble("", Modifier.width(288.dp), kind = LabChatContentKind.Content,
                        mediaItems = listOf(LabChatMediaItem("image", LabChatMediaKind.Image, "Image", aspectRatio = ratio)),
                        mediaPreview = { Box(Modifier.fillMaxSize().background(Color.Gray).onGloballyPositioned { size = it.size }) })
                }
            }) { _, _ ->
                assertEquals(274, size.width)
                assertEquals(size.width / ratio, size.height.toFloat(), .5f, "The source media ratio must survive the public API")
            }
        }
        var size = IntSize.Zero
        render("wide-video-200", theme, scale = 2f, content = {
            Box(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp)) {
                LabChatBubble("", Modifier.width(360.dp), kind = LabChatContentKind.Content,
                    mediaItems = listOf(LabChatMediaItem("video", LabChatMediaKind.Video, "Clip", duration = "00:10", sizeLabel = "12.0 KB", aspectRatio = 3f)),
                    mediaPreview = { Box(Modifier.fillMaxSize().background(Color.Gray).onGloballyPositioned { size = it.size }) })
            }
        }) { scene, _ ->
            assertEquals(size.width / 3f, size.height.toFloat(), .5f)
            assertTrue(size.height >= 204, "Scaled indicator and hover play control need distinct vertical room")
            assertTrue(nodes(scene).any { (it.config.getOrNull(SemanticsProperties.HorizontalScrollAxisRange)?.maxValue?.invoke() ?: 0f) > 0f },
                "A narrow viewport must retain access to the complete media through horizontal scrolling")
            assertTrue(label(scene, "Воспроизвести: Clip").config.contains(SemanticsActions.OnClick))
        }
    }

    @Test fun malformedRatiosFailBeforeLayoutWhileNonterminalStatusesRemainReadable() {
        for (ratio in listOf(0f, -1f, Float.NaN, Float.POSITIVE_INFINITY, Float.NEGATIVE_INFINITY)) assertFailsWith<IllegalArgumentException> {
            validateChatContent(listOf(LabChatMediaItem("invalid", LabChatMediaKind.Image, "Preview", aspectRatio = ratio)), null)
        }
        val theme = theme()
        var signatureOnly = Rect.Zero
        render("sending-failed-custom", theme, scale = 2f, content = {
            Column(Modifier.fillMaxSize().background(theme.colors["bg-primary"]).padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                LabChatBubble("Message", Modifier.width(360.dp), delivery = LabChatDelivery.Sending)
                LabChatBubble("Message", Modifier.width(360.dp), delivery = LabChatDelivery.Failed)
                LabChatBubble("Message", Modifier.width(360.dp), deliveryLabel = "Retry later")
                LabChatBubble("", Modifier.width(140.dp), timestamp = "12:34 · modified", delivery = LabChatDelivery.Read, deliveryLabel = "Long clock")
                LabChatBubble("", Modifier.width(140.dp).onGloballyPositioned { signatureOnly = it.boundsInRoot() },
                    kind = LabChatContentKind.Content, author = "Only signature")
            }
        }) { scene, _ ->
            for (value in listOf("Отправляется", "Не отправлено", "Retry later")) assertTrue(text(scene, value).boundsInRoot.height >= 24f)
            val clock = text(scene, "12:34 · modified").boundsInRoot
            val tick = label(scene, "Long clock").boundsInRoot
            assertEquals(16f, tick.width, "A long timestamp must reserve the delivery glyph")
            assertEquals(clock.right, tick.left)
            assertEquals(48f, signatureOnly.height, "Signature-only Content must not add an empty message row")
        }
    }
}
