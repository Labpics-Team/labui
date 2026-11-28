package pics.lab.ui

import io.github.vinceglb.filekit.PlatformFile
import io.github.vinceglb.filekit.lastModified
import io.github.vinceglb.filekit.mimeType
import io.github.vinceglb.filekit.name
import io.github.vinceglb.filekit.size
import io.github.vinceglb.filekit.source
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.IO
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import kotlinx.io.Buffer
import kotlinx.io.buffered
import kotlinx.io.readByteArray
import kotlinx.io.write

/** Selected file metadata and lazy content access, independent of picker implementation. */
public class LabUploadFile internal constructor(
    public val name: String, public val size: Long, public val type: String, public val key: String,
    private val read: suspend (consume: suspend (ByteArray, Int, Int) -> Unit) -> Unit,
) {
    /** The chunk is borrowed until consume returns. Large files need no whole-file allocation. */
    public suspend fun readChunks(maxBytes: Long = Long.MAX_VALUE, consume: suspend (ByteArray, Int, Int) -> Unit) {
        require(maxBytes >= 0 && (size < 0 || size <= maxBytes)) { "File exceeds the read limit" }
        var total = 0L
        read { bytes, offset, count ->
            currentCoroutineContext().ensureActive()
            require(count.toLong() <= maxBytes - total) { "File exceeds the read limit" }
            total += count; consume(bytes, offset, count)
        }
    }
    /** For small payloads only; the caller explicitly chooses the memory limit. */
    public suspend fun readBytes(maxBytes: Int): ByteArray {
        val result = Buffer()
        readChunks(maxBytes.toLong()) { bytes, offset, count -> result.write(bytes, offset, offset + count) }
        return result.readByteArray()
    }
    public companion object {
        public fun fromBytes(name: String, bytes: ByteArray, type: String = "application/octet-stream"): LabUploadFile {
            val snapshot = bytes.copyOf()
            return LabUploadFile(name, snapshot.size.toLong(), type, "$name:${snapshot.size}:$type") { consume ->
                var offset = 0
                while (offset < snapshot.size) {
                    val count = minOf(65536, snapshot.size - offset); consume(snapshot, offset, count); offset += count
                }
            }
        }
        internal fun fromPlatform(file: PlatformFile): LabUploadFile {
            val name = file.name; val size = file.size(); val type = file.mimeType()?.let { "${it.primaryType}/${it.subtype}" } ?: ""
            val modified = file.lastModified().toEpochMilliseconds()
            return LabUploadFile(name, size, type, "$name:$size:$modified:$type") { consume ->
                withContext(Dispatchers.IO) {
                    file.source().buffered().use { source ->
                        val chunk = ByteArray(65536)
                        while (true) {
                            currentCoroutineContext().ensureActive()
                            val count = source.readAtMostTo(chunk)
                            if (count == -1) break
                            consume(chunk, 0, count)
                        }
                    }
                }
            }
        }
    }
}
public enum class LabFileError { InvalidType, TooLarge, TooSmall, TooMany, Duplicate, Unreadable }
public data class LabFileRejection(val file: LabUploadFile, val errors: List<LabFileError>)
public data class LabFileLimits(
    val accept: List<String> = emptyList(), val maxFiles: Int = 1,
    val minFileSize: Long = 0, val maxFileSize: Long = Long.MAX_VALUE,
) {
    public val valid: Boolean get() = maxFiles > 0 && minFileSize >= 0 && maxFileSize >= minFileSize
    internal fun errors(file: LabUploadFile): List<LabFileError> = buildList {
        if (!valid || file.size < 0) { add(LabFileError.Unreadable); return@buildList }
        if (accept.isNotEmpty() && accept.none { raw ->
            val rule = raw.trim().lowercase()
            when { rule.startsWith('.') -> file.name.lowercase().endsWith(rule)
                rule.endsWith("/*") -> file.type.lowercase().startsWith(rule.dropLast(1))
                else -> file.type.equals(rule, ignoreCase = true) }
        }) add(LabFileError.InvalidType)
        if (file.size < minFileSize) add(LabFileError.TooSmall)
        if (file.size > maxFileSize) add(LabFileError.TooLarge)
    }
    internal fun accepted(value: List<LabUploadFile>): List<LabUploadFile> =
        if (!valid || value.size > maxFiles) emptyList() else value.filter { errors(it).isEmpty() }.distinctBy { it.key }
}
