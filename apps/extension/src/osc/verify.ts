import { HybridError } from "@live-connector/error"

const DEFAULT_TIMEOUT_MS = 1_500
const POLL_INTERVAL_MS = 100

export async function converge<T>(
    read: () => Promise<T>,
    matches: (value: T) => boolean,
    label: string,
    timeout_ms: number = DEFAULT_TIMEOUT_MS,
): Promise<T> {
    const deadline = Date.now() + timeout_ms
    let last: T | undefined
    for (;;) {
        last = await read()
        if (matches(last)) {
            return last
        }
        if (Date.now() >= deadline) {
            break
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
    }
    throw new HybridError(
        "OSC_WRITE_UNCERTAIN",
        `${label} was not confirmed (observed ${String(last)})`,
    )
}

export async function convergeNumber(
    read: () => Promise<number>,
    expected: number,
    label: string,
    tolerance = 0.05,
): Promise<number> {
    return converge(read, (value) => Math.abs(value - expected) <= tolerance, label)
}
