package pics.lab.ui.colors

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import pics.lab.colors.ColorResolutionPriority
import pics.lab.colors.compileProgramWire
import pics.lab.ui.LabAppearance
import pics.lab.ui.LabColorOutput
import pics.lab.ui.LabPreferences
import pics.lab.ui.LabPreparedColorProgram
import pics.lab.ui.PreparedColorProgramHost
import pics.lab.ui.loadLabColorProgram

/** Reuses the four bundled profiles. Each native solver lives only until its immutable output is read. */
public class LabColorsProgramHost : PreparedColorProgramHost {
    private data class Key(val appearance: LabAppearance, val increasedContrast: Boolean)
    private val lock = Any()
    private val entries = mutableMapOf<Key, LabColorOutput>()
    private var closed = false

    override suspend fun resolve(preferences: LabPreferences): LabColorOutput = withContext(Dispatchers.Default) {
        val key = Key(preferences.appearance, preferences.increasedContrast)
        synchronized(lock) {
            check(!closed) { "Colors host is closed" }
            entries[key]?.let { return@withContext it }
        }
        // Resource I/O can suspend; never hold the native-handle monitor across it.
        val prepared = loadLabColorProgram(preferences)
        synchronized(lock) {
            check(!closed) { "Colors host is closed" }
            entries.getOrPut(key) { evaluate(prepared) }
        }
    }

    override suspend fun resolvePrepared(prepared: LabPreparedColorProgram): LabColorOutput = withContext(Dispatchers.Default) {
        synchronized(lock) {
            check(!closed) { "Colors host is closed" }
            evaluate(prepared)
        }
    }

    private fun evaluate(prepared: LabPreparedColorProgram): LabColorOutput =
        compileProgramWire(prepared.bytes, 1u).use { program ->
            fun resolve(revision: ULong, priority: ColorResolutionPriority) =
                program.updateObservedWithPriority(revision, listOf(1u), prepared.background, 1u, emptyMap(), priority)
            var snapshot = resolve(1uL, ColorResolutionPriority.FIRST_FRAME)
            if (snapshot.state() == "incomplete") {
                snapshot.close()
                snapshot = resolve(2uL, ColorResolutionPriority.QUALITY)
            }
            snapshot.use {
                require(snapshot.state() == "ready") { "Initial Colors output is ${snapshot.state()}" }
                val count = snapshot.outputCount()
                require(count <= Int.MAX_VALUE.toULong() / 3u) { "Colors output exceeds the supported array size" }
                val slots = IntArray(count.toInt())
                val rgb = ByteArray(slots.size * 3)
                val opacity = DoubleArray(slots.size)
                for (index in slots.indices) {
                    slots[index] = snapshot.outputSlot(index.toUInt()).toInt()
                    val channels = snapshot.outputRgb(index.toUInt())
                    require(channels.size == 3) { "Invalid Colors RGB output" }
                    channels.copyInto(rgb, index * 3)
                    opacity[index] = snapshot.outputOpacity(index.toUInt())
                }
                prepared.output(slots, rgb, opacity)
            }
        }

    override fun close() {
        synchronized(lock) {
            if (closed) return
            closed = true
            entries.clear()
        }
    }
}
