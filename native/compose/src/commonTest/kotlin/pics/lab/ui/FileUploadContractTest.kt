package pics.lab.ui

import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertContentEquals
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse

class FileUploadContractTest {
    @Test fun restrictionsApplyBeforeTheFileEntersTheAcceptedList() {
        val file = LabUploadFile.fromBytes("report.txt", byteArrayOf(1, 2, 3), "text/plain")
        assertEquals(listOf(file), LabFileLimits(accept = listOf("text/*"), maxFileSize = 3).accepted(listOf(file)))
        assertEquals(emptyList(), LabFileLimits(accept = listOf(".pdf")).accepted(listOf(file)))
        assertEquals(emptyList(), LabFileLimits(maxFileSize = 2).accepted(listOf(file)))
        assertEquals(emptyList(), LabFileLimits(minFileSize = 4).accepted(listOf(file)))
        assertEquals(listOf(file), LabFileLimits(maxFiles = 2).accepted(listOf(file, file)))
        assertFalse(LabFileLimits(maxFiles = 0).valid)
    }
    @Test fun contentRemainsLazyAndHasAnExplicitMemoryBound() = runTest {
        val source = byteArrayOf(1, 2, 3)
        val file = LabUploadFile.fromBytes("data.bin", source)
        source[0] = 9
        assertContentEquals(byteArrayOf(1, 2, 3), file.readBytes(3))
        assertFailsWith<IllegalArgumentException> { file.readBytes(2) }
        var bytes = 0
        file.readChunks { _, _, count -> bytes += count }
        assertEquals(3, bytes)
    }
}
