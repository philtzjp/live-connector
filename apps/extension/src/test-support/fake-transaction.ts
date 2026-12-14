export function runWithinTransaction<T>(fn: () => T): T {
    if (fn.constructor.name === "AsyncFunction") {
        throw new Error(
            "withinTransaction callback must be synchronous; an async function was passed",
        )
    }
    return fn()
}
