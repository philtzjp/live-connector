export type CaptureValidationLevel = "unverified" | "integration-tested"

export type OscSettings = {
    enabled: boolean
    host: string
    sendPort: number
    replyPort: number
    timeoutMs: number
}

export type RenderSource = "audio-track-pre-fx" | "main"

export type RenderMethod = "sdk-pre-fx" | "realtime-resampling"

export type RenderPhase =
    | "preflight"
    | "preparing"
    | "armed"
    | "preroll"
    | "recording"
    | "finalizing"
    | "exporting"
    | "restoring"
    | "stopping"
    | "completed"
    | "failed"
    | "cancelled"

export type AudioStatus = "pending" | "ready" | "failed"

export type CleanupStatus = "pending" | "complete" | "needs_attention"

export type RenderProgress = {
    currentBeat: number
    endBeat: number
    fraction: number
}

export type AudioArtifact = {
    sampleRate: number
    channels: number
    frames: number
    sha256: string
    durationSeconds: number
    sampleFormat: string
}

export type RenderJobRecord = {
    id: string
    status: "running" | "done" | "error" | "cancelled"
    at: string
    source: RenderSource
    method: RenderMethod
    phase: RenderPhase
    startTime: number
    endTime: number
    duration: number
    durationSeconds?: number
    audioStatus: AudioStatus
    cleanupStatus: CleanupStatus
    track?: { index: number; name: string; kind: "audio" }
    progress?: RenderProgress
    filePath?: string
    audio?: AudioArtifact
    requestId?: string
    planId?: string
    setId?: string
    captureTrackRetained?: boolean
    error?: string
    warnings?: string[]
    unrecovered?: string[]
}

export type MainRenderArgs = {
    startTime: number
    endTime: number
    preRollBeats: number
    keepCaptureTrack: boolean
}

export type RenderPlan = {
    planId: string
    setId: string
    source: "main"
    method: "realtime-resampling"
    timeUnit: "quarter-note-beats"
    range: { startTime: number; endTime: number }
    preRollBeats: number
    keepCaptureTrack: boolean
    argHash: string
    effects: string[]
    warnings: string[]
    requiresConfirmation: true
    createdAt: string
    expiresAt: string
}

export type AppliedSetting = {
    key: string
    value: number | boolean
}

export type CaptureJournal = {
    jobId: string
    setId: string
    requestId: string
    argHash: string
    phase: RenderPhase
    createdAt: string
    updatedAt: string
    before: CaptureBeforeState
    applied: AppliedSetting[]
    captureTrack?: CaptureTrackIdentity
    audioStatus: AudioStatus
    cleanupStatus: CleanupStatus
    artifactPath?: string
    unrecovered?: string[]
}

export type CaptureBeforeState = {
    currentSongTime: number | null
    isPlaying: boolean | null
    loop: boolean | null
    loopStart: number | null
    loopLength: number | null
    punchIn: boolean | null
    punchOut: boolean | null
    recordMode: boolean | null
    backToArranger: boolean | null
}

export type CaptureTrackIdentity = {
    uniqueName: string
    sdkHandle: string
    oscIndex: number
}

export type OscArg = string | number | boolean

export type OscMessage = {
    address: string
    args: OscArg[]
}
