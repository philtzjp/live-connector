import type { CaptureValidationLevel } from "../types/hybrid"

export type CapabilitiesInput = {
    oscEnabled: boolean
    oscConnected: boolean
    oscReason: string | undefined
    maxCaptureBeats: number
    maxArtifactBytes: number
    validationLevel: CaptureValidationLevel
    validationId: string | undefined
}

export type MainOutputCapability = {
    available: boolean
    method: "realtime-resampling"
    reason?: string
    requiresConfirmation: true
    requiresStoppedTransport: true
    timeUnit: "quarter-note-beats"
    supportsIsolatedTail: false
    supportsOffline: false
}

export type RenderCapabilities = {
    audioTrackPreFx: { available: true; method: "sdk-pre-fx" }
    mainOutput: MainOutputCapability
}

export type RuntimeCapabilities = {
    osc: { connected: boolean; reason?: string }
    capturePairing: "verified-on-job-start"
    realtimeRenderLimit: 1
    maxCaptureBeats: number
    maxArtifactBytes: number
    validationLevel: CaptureValidationLevel
    validationId?: string
}

export function buildRenderCapabilities(input: CapabilitiesInput): RenderCapabilities {
    const available = input.oscEnabled && input.oscConnected
    const main_output: MainOutputCapability = {
        available,
        method: "realtime-resampling",
        requiresConfirmation: true,
        requiresStoppedTransport: true,
        timeUnit: "quarter-note-beats",
        supportsIsolatedTail: false,
        supportsOffline: false,
    }
    if (!available) {
        main_output.reason = input.oscReason ?? "AbletonOSC is not connected"
    }
    return {
        audioTrackPreFx: { available: true, method: "sdk-pre-fx" },
        mainOutput: main_output,
    }
}

export function buildRuntimeCapabilities(input: CapabilitiesInput): RuntimeCapabilities {
    const osc: { connected: boolean; reason?: string } = { connected: input.oscConnected }
    if (!input.oscConnected) {
        osc.reason = input.oscReason ?? "AbletonOSC is not connected"
    }
    return {
        osc,
        capturePairing: "verified-on-job-start",
        realtimeRenderLimit: 1,
        maxCaptureBeats: input.maxCaptureBeats,
        maxArtifactBytes: input.maxArtifactBytes,
        validationLevel: input.validationLevel,
        ...(input.validationId !== undefined ? { validationId: input.validationId } : {}),
    }
}
