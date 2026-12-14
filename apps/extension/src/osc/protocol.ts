import { BadRequestError } from "@live-connector/error"

import type { OscArg, OscMessage } from "../types/hybrid"

export const RESAMPLING_INPUT_NAME = "Resampling"

export const MONITOR_STATE_OFF = 2

export const OSC_SONG_ENDPOINTS = {
    startPlaying: "/live/song/start_playing",
    stopPlaying: "/live/song/stop_playing",
    getIsPlaying: "/live/song/get/is_playing",
    getCurrentSongTime: "/live/song/get/current_song_time",
    setCurrentSongTime: "/live/song/set/current_song_time",
    getTempo: "/live/song/get/tempo",
    getRecordMode: "/live/song/get/record_mode",
    setRecordMode: "/live/song/set/record_mode",
    getLoop: "/live/song/get/loop",
    setLoop: "/live/song/set/loop",
    getLoopStart: "/live/song/get/loop_start",
    setLoopStart: "/live/song/set/loop_start",
    getLoopLength: "/live/song/get/loop_length",
    setLoopLength: "/live/song/set/loop_length",
    getPunchIn: "/live/song/get/punch_in",
    setPunchIn: "/live/song/set/punch_in",
    getPunchOut: "/live/song/get/punch_out",
    setPunchOut: "/live/song/set/punch_out",
    getTrackNames: "/live/song/get/track_names",
    getNumTracks: "/live/song/get/num_tracks",
    getBackToArranger: "/live/song/get/back_to_arranger",
    setBackToArranger: "/live/song/set/back_to_arranger",
} as const

export const OSC_TRACK_ENDPOINTS = {
    getName: "/live/track/get/name",
    getArm: "/live/track/get/arm",
    setArm: "/live/track/set/arm",
    getPlayingSlotIndex: "/live/track/get/playing_slot_index",
    getMonitoringState: "/live/track/get/current_monitoring_state",
    setMonitoringState: "/live/track/set/current_monitoring_state",
    getAvailableInputRoutingTypes: "/live/track/get/available_input_routing_types",
    getInputRoutingType: "/live/track/get/input_routing_type",
    setInputRoutingType: "/live/track/set/input_routing_type",
    getAvailableOutputRoutingTypes: "/live/track/get/available_output_routing_types",
    getOutputRoutingType: "/live/track/get/output_routing_type",
    setOutputRoutingType: "/live/track/set/output_routing_type",
    getSend: "/live/track/get/send",
    setSend: "/live/track/set/send",
} as const

function describe(message: OscMessage): string {
    return `OSC reply "${message.address}"`
}

function toNumber(value: OscArg | undefined, message: OscMessage): number {
    if (typeof value === "number") {
        return value
    }
    if (typeof value === "boolean") {
        return value ? 1 : 0
    }
    throw new BadRequestError(`${describe(message)} did not contain a numeric value`)
}

function toBoolean(value: OscArg | undefined, message: OscMessage): boolean {
    if (typeof value === "boolean") {
        return value
    }
    if (typeof value === "number") {
        return value !== 0
    }
    throw new BadRequestError(`${describe(message)} did not contain a boolean value`)
}

function toStringArgs(values: OscArg[]): string[] {
    return values.map((value) => (typeof value === "string" ? value : String(value)))
}

export function expectSongNumber(message: OscMessage): number {
    return toNumber(message.args[0], message)
}

export function expectSongBoolean(message: OscMessage): boolean {
    return toBoolean(message.args[0], message)
}

export function expectTrackNumber(message: OscMessage): number {
    return toNumber(message.args[1], message)
}

export function expectTrackBoolean(message: OscMessage): boolean {
    return toBoolean(message.args[1], message)
}

export function expectTrackString(message: OscMessage): string {
    const value = message.args[1]
    if (typeof value !== "string") {
        throw new BadRequestError(`${describe(message)} did not contain a string value`)
    }
    return value
}

export function expectTrackStringList(message: OscMessage): string[] {
    return toStringArgs(message.args.slice(1))
}

export function expectSongStringList(message: OscMessage): string[] {
    return toStringArgs(message.args)
}

export function expectSendNumber(message: OscMessage): number {
    return toNumber(message.args[2], message)
}

export function findResamplingCandidate(candidates: string[]): string | null {
    for (const candidate of candidates) {
        if (
            candidate === RESAMPLING_INPUT_NAME ||
            candidate.endsWith(` ${RESAMPLING_INPUT_NAME}`)
        ) {
            return candidate
        }
    }
    return null
}
