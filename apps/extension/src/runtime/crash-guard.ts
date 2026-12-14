import type { Logger } from "@live-connector/log"

const INVALID_OBJECT_REFERENCE = "Invalid object reference"

let installed = false

type CrashGuardHandle = {
    uninstall: () => void
}

function describeError(error: unknown): Record<string, unknown> {
    if (error instanceof Error) {
        return {
            name: error.name,
            message: error.message,
            ...(error.stack !== undefined ? { stack: error.stack } : {}),
            isInvalidObjectReference: error.message.includes(INVALID_OBJECT_REFERENCE),
        }
    }
    return { name: "NonError", message: String(error), isInvalidObjectReference: false }
}

export function installCrashGuard(log: Logger): CrashGuardHandle {
    if (installed) {
        return { uninstall: () => {} }
    }

    const onUncaughtException = (error: unknown): void => {
        log.error("uncaught exception was contained; process stays alive", describeError(error))
    }

    const onUnhandledRejection = (reason: unknown): void => {
        log.error("unhandled rejection was contained; process stays alive", describeError(reason))
    }

    process.on("uncaughtException", onUncaughtException)
    process.on("unhandledRejection", onUnhandledRejection)
    installed = true

    return {
        uninstall: () => {
            process.off("uncaughtException", onUncaughtException)
            process.off("unhandledRejection", onUnhandledRejection)
            installed = false
        },
    }
}
