import { HybridError } from "@live-connector/error"

export class RuntimeLocks {
    private recording_owner: string | null = null

    acquireRecording(job_id: string): void {
        if (this.recording_owner !== null) {
            throw new HybridError(
                "RENDER_BUSY",
                `Render job "${this.recording_owner}" is currently recording; only cancel and reads are allowed`,
            )
        }
        this.recording_owner = job_id
    }

    releaseRecording(job_id: string): void {
        if (this.recording_owner === job_id) {
            this.recording_owner = null
        }
    }

    recordingOwner(): string | null {
        return this.recording_owner
    }

    isRecording(): boolean {
        return this.recording_owner !== null
    }

    assertWritable(): void {
        if (this.recording_owner !== null) {
            throw new HybridError(
                "RENDER_BUSY",
                `Render job "${this.recording_owner}" is recording; writes and undo are rejected until it finishes or is cancelled`,
            )
        }
    }

    assertTransportFree(operation: string): void {
        if (this.recording_owner !== null) {
            throw new HybridError(
                "TRANSPORT_BUSY",
                `${operation} is not allowed while render job "${this.recording_owner}" is recording`,
                409,
                {
                    hint: `Cancel the recording with CALL render.cancel("${this.recording_owner}") instead of stopping the Transport directly.`,
                },
            )
        }
    }
}
