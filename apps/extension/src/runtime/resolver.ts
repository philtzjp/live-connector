import { HybridError } from "@live-connector/error"

import type { OscRoutingAdapter } from "../osc/routing"

export class CaptureResolver {
    private readonly routing: OscRoutingAdapter

    constructor(routing: OscRoutingAdapter) {
        this.routing = routing
    }

    async resolveOscIndex(unique_name: string, sdk_track_names: string[]): Promise<number> {
        const osc_names = await this.routing.listTrackNames()
        const matches: number[] = []
        for (const [index, name] of osc_names.entries()) {
            if (name === unique_name) {
                matches.push(index)
            }
        }
        if (matches.length !== 1) {
            throw new HybridError(
                "SET_IDENTITY_MISMATCH",
                `Expected exactly one OSC track named "${unique_name}", found ${matches.length}`,
            )
        }
        const index = matches[0]
        if (index === undefined || sdk_track_names[index] !== unique_name) {
            throw new HybridError(
                "SET_IDENTITY_MISMATCH",
                `SDK and OSC track order disagree at index ${index ?? "?"}; refusing to send OSC changes`,
            )
        }
        return index
    }
}
