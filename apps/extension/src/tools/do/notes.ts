import type { Clip, MidiClip, NoteDescription } from "@ableton-extensions/sdk"
import { BadRequestError } from "@live-connector/error"
import { z } from "zod"

import type { TargetApiVersion } from "../../deps"

export const noteSchema = z.object({
    pitch: z.number().int().min(0).max(127).describe("MIDI ノート番号 0-127（60=C3）"),
    startTime: z.number().min(0).describe("クリップ相対拍（beats、クリップ先頭からの位置）"),
    duration: z.number().positive().describe("音価（beats）"),
    velocity: z.number().min(0).max(127).optional().describe("ベロシティ 0-127（既定 100）"),
    muted: z.boolean().optional().describe("ノートをミュートする"),
    probability: z.number().min(0).max(1).optional().describe("発音確率 0-1"),
    releaseVelocity: z.number().min(0).max(127).optional().describe("リリースベロシティ 0-127"),
    velocityDeviation: z.number().optional().describe("ベロシティのランダム偏差"),
})

export type NoteInput = z.infer<typeof noteSchema>

type NoteStartTime = { startTime: number }

export function clipNoteLength(clip: Clip<TargetApiVersion>): number {
    return Math.max(clip.duration, clip.loopEnd, clip.endMarker)
}

export function findOutOfRangeNotes(
    notes: readonly NoteStartTime[],
    clipLength: number,
): { index: number; startTime: number }[] {
    const offending: { index: number; startTime: number }[] = []
    notes.forEach((note, index) => {
        if (note.startTime < 0 || note.startTime >= clipLength) {
            offending.push({ index, startTime: note.startTime })
        }
    })
    return offending
}

function collisionKey(note: { pitch: number; startTime: number }): string {
    return `${note.pitch}:${note.startTime}`
}

export function mergeNotes(
    existing: readonly NoteDescription[],
    incoming: readonly NoteDescription[],
): NoteDescription[] {
    const incoming_keys = new Set(incoming.map(collisionKey))
    const kept = existing.filter((note) => !incoming_keys.has(collisionKey(note)))
    return [...kept, ...incoming]
}

export function clearNotesInRange(
    existing: readonly NoteDescription[],
    start: number,
    end: number,
): { kept: NoteDescription[]; removed: number } {
    const kept = existing.filter((note) => note.startTime < start || note.startTime >= end)
    return { kept, removed: existing.length - kept.length }
}

function _selectDescription(): string {
    return 'MidiClip を単一ノード変数で RETURN する Cypher。query のようなプロパティ射影（RETURN c.name）や複数変数（RETURN t, c）は不可。例: MATCH (c:MidiClip {name:"Bass"}) RETURN c'
}

export function toNoteDescription(input: NoteInput): NoteDescription {
    const note: NoteDescription = {
        pitch: input.pitch,
        startTime: input.startTime,
        duration: input.duration,
    }
    if (input.velocity !== undefined) {
        note.velocity = input.velocity
    }
    if (input.muted !== undefined) {
        note.muted = input.muted
    }
    if (input.probability !== undefined) {
        note.probability = input.probability
    }
    if (input.releaseVelocity !== undefined) {
        note.releaseVelocity = input.releaseVelocity
    }
    if (input.velocityDeviation !== undefined) {
        note.velocityDeviation = input.velocityDeviation
    }
    return note
}

export type NoteWriteParams = {
    tool_name: string
    notes: NoteInput[]
    mode: "replace" | "merge" | "clear_range"
    range: { start: number; end: number } | undefined
    allowOutOfRange: boolean | undefined
}

export type NoteWritePlan = {
    summary: Record<string, unknown>
    computeNextNotes: () => NoteDescription[]
}

export function planNoteWrite(
    clip: MidiClip<TargetApiVersion>,
    params: NoteWriteParams,
): NoteWritePlan {
    if (params.mode !== "clear_range" && params.notes.length === 0) {
        throw new BadRequestError(
            `${params.tool_name}: ${params.mode} mode requires a non-empty notes array`,
            {
                hint: 'Pass notes like [{pitch:60, startTime:0, duration:1, velocity:100}]. To intentionally remove notes, use mode:"clear_range" with range:{start:0, end:<clipLength>}.',
            },
        )
    }
    const clip_length = clipNoteLength(clip)
    const incoming = params.notes.map(toNoteDescription)

    const out_of_range =
        params.mode === "clear_range" ? [] : findOutOfRangeNotes(params.notes, clip_length)
    if (out_of_range.length > 0 && params.allowOutOfRange !== true) {
        throw new BadRequestError(
            `${out_of_range.length} note(s) fall outside the clip's relative range [0, ${clip_length}). Note startTime is clip-relative beats, not arrangement-absolute beats.`,
            {
                hint: `LOM has two time coordinate systems: note startTime / clip markers are CLIP-RELATIVE beats in [0, clipLength); Clip.startTime/endTime and create_arrangement_clip startTime are ARRANGEMENT-ABSOLUTE beats. Recompute the offending notes relative to the clip start, or pass allowOutOfRange:true. Offending indices: ${out_of_range.map((entry) => `${entry.index}@${entry.startTime}`).join(", ")}.`,
            },
        )
    }

    const tail_overflow =
        params.mode === "clear_range"
            ? 0
            : params.notes.filter(
                  (input) =>
                      input.startTime >= 0 &&
                      input.startTime < clip_length &&
                      input.startTime + input.duration > clip_length,
              ).length

    const summary: Record<string, unknown> = {
        mode: params.mode,
        clipLength: clip_length,
        outOfRange: out_of_range.length,
        tailOverflow: tail_overflow,
    }

    if (params.mode === "replace") {
        summary.noteCount = incoming.length
        return { summary, computeNextNotes: () => incoming }
    }
    if (params.mode === "merge") {
        const existing = clip.notes
        summary.added = incoming.length
        summary.previous = existing.length
        summary.noteCount = mergeNotes(existing, incoming).length
        return { summary, computeNextNotes: () => mergeNotes(clip.notes, incoming) }
    }
    const range = params.range
    if (range === undefined) {
        throw new BadRequestError(
            `${params.tool_name}: clear_range mode requires a range {start, end}`,
            {
                hint: "Pass range as clip-relative beats, e.g. range:{start:0, end:4}.",
            },
        )
    }
    if (range.end <= range.start) {
        throw new BadRequestError(
            `range.end (${range.end}) must be greater than range.start (${range.start})`,
            {
                hint: "range is [start, end) in clip-relative beats and must satisfy end > start, e.g. range:{start:0, end:4}.",
            },
        )
    }
    if (range.start >= clip_length) {
        throw new BadRequestError(
            `range [${range.start}, ${range.end}) is entirely outside the clip's relative range [0, ${clip_length})`,
            {
                hint: `range uses CLIP-RELATIVE beats in [0, clipLength=${clip_length}); Clip.startTime/endTime are ARRANGEMENT-ABSOLUTE beats and belong to a different coordinate system. Recompute the range relative to the clip start.`,
            },
        )
    }
    const cleared = clearNotesInRange(clip.notes, range.start, range.end)
    summary.removed = cleared.removed
    summary.range = range
    summary.noteCount = cleared.kept.length
    return {
        summary,
        computeNextNotes: () => clearNotesInRange(clip.notes, range.start, range.end).kept,
    }
}
