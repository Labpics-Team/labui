import Foundation
import LabColors
import LabUIExample

/// The SwiftPM solver sits behind the shared Kotlin host protocol; UI components only see roles.
final class LabColorsProgramHost: NSObject, PreparedColorProgramHost {
    private let queue = DispatchQueue(label: "pics.lab.ui.colors", qos: .userInitiated)
    private var entries: [String: LabColorOutput] = [:]
    private var closed = false

    func resolve(preferences: LabPreferences, completionHandler: @escaping (LabColorOutput?, Error?) -> Void) {
        let key = "\(preferences.appearance.name):\(preferences.increasedContrast)"
        // Start Kotlin's exported suspend loader on main. Native solving happens on the private
        // queue; callbacks leave that queue before returning to Kotlin or disposing the host.
        DispatchQueue.main.async {
            LabColorProgramsKt.loadLabColorProgram(preferences: preferences) { prepared, error in
                guard let prepared else {
                    completionHandler(nil, error ?? Self.failure("No prepared Colors program"))
                    return
                }
                self.resolve(prepared, key: key, completion: completionHandler)
            }
        }
    }

    func resolvePrepared(prepared: LabPreparedColorProgram, completionHandler: @escaping (LabColorOutput?, Error?) -> Void) {
        resolve(prepared, key: nil, completion: completionHandler)
    }

    private func resolve(_ prepared: LabPreparedColorProgram, key: String?, completion: @escaping (LabColorOutput?, Error?) -> Void) {
        queue.async {
            let result: Result<LabColorOutput, Error> = Result {
                guard !self.closed else { throw Self.failure("Colors host is closed") }
                if let key, let colors = self.entries[key] { return colors }
                let colors = try self.evaluate(prepared)
                if let key { self.entries[key] = colors }
                return colors
            }
            DispatchQueue.main.async {
                switch result {
                case .success(let colors): completion(colors, nil)
                case .failure(let error): completion(nil, error)
                }
            }
        }
    }

    private func evaluate(_ prepared: LabPreparedColorProgram) throws -> LabColorOutput {
        let program = try compileProgramWire(bytes: Self.data(prepared.bytes), streamId: 1)
        let background = Self.data(prepared.background)
        func resolve(_ revision: UInt64, _ priority: ColorResolutionPriority) throws -> ProgramSnapshot {
            try program.updateObservedWithPriority(revision: revision, scenarioIds: [1],
                surfaces: background, surfaceCount: 1, opacities: [:], priority: priority)
        }
        var snapshot = try resolve(1, .firstFrame)
        if snapshot.state() == "incomplete" { snapshot = try resolve(2, .quality) }
        guard snapshot.state() == "ready" else {
            throw Self.failure("Initial Colors output is \(snapshot.state())")
        }
        guard snapshot.outputCount() <= UInt64(Int32.max / 3) else {
            throw Self.failure("Colors output exceeds the supported array size")
        }
        let count = Int32(snapshot.outputCount())
        let slots = KotlinIntArray(size: count)
        let rgb = KotlinByteArray(size: count * 3)
        let opacity = KotlinDoubleArray(size: count)
        for index in 0..<count {
            slots.set(index: index, value: Int32(bitPattern: try snapshot.outputSlot(index: UInt32(index))))
            let channels = try snapshot.outputRgb(index: UInt32(index))
            guard channels.count == 3 else { throw Self.failure("Invalid Colors RGB output") }
            for channel in 0..<3 {
                rgb.set(index: index * 3 + Int32(channel), value: Int8(bitPattern: channels[channel]))
            }
            opacity.set(index: index, value: try snapshot.outputOpacity(index: UInt32(index)))
        }
        return try prepared.output(outputSlots: slots, rgb: rgb, opacity: opacity)
    }

    func close() {
        queue.sync {
            closed = true
            entries.removeAll()
        }
    }

    private static func data(_ bytes: KotlinByteArray) -> Data {
        Data((0..<bytes.size).map { UInt8(bitPattern: bytes.get(index: $0)) })
    }

    private static func failure(_ message: String) -> NSError {
        NSError(domain: "pics.lab.ui.colors", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
    }
}
