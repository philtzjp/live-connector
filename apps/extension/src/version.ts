import { ConfigError } from "@live-connector/error"

declare const __LIVE_CONNECTOR_VERSION__: string | undefined

function resolveServiceVersion(): string {
    if (typeof __LIVE_CONNECTOR_VERSION__ === "string" && __LIVE_CONNECTOR_VERSION__.length > 0) {
        return __LIVE_CONNECTOR_VERSION__
    }
    throw new ConfigError(
        "Build did not inject __LIVE_CONNECTOR_VERSION__. Bundle via build.ts so the version is defined from VERSION.",
    )
}

export const SERVICE_VERSION: string = resolveServiceVersion()
