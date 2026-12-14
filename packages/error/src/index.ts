const ERROR_TYPE_BASE_URI = "urn:live-connector:error"

export type ProblemDetails = {
    type: string
    title: string
    status: number
    detail?: string
    instance?: string
}

export type McpErrorMetadata = {
    hint?: string
    validProperties?: string[]
    validRelationships?: string[]
    validStartLabels?: string[]
    validDeviceNames?: string[]
}

export type McpError = {
    error: string
    detail: string
    hint?: string
    validProperties?: string[]
    validRelationships?: string[]
    validStartLabels?: string[]
    validDeviceNames?: string[]
}

export type AppErrorArgs = {
    type?: string
    title: string
    status: number
    detail?: string
    metadata?: McpErrorMetadata | undefined
    code?: string
}

export class AppError extends Error {
    readonly type: string
    readonly title: string
    readonly status: number
    readonly detail: string | undefined
    readonly metadata: McpErrorMetadata | undefined
    readonly code: string | undefined

    constructor(args: AppErrorArgs) {
        super(args.detail ?? args.title)
        this.name = new.target.name
        this.type = args.type ?? "about:blank"
        this.title = args.title
        this.status = args.status
        this.detail = args.detail
        this.metadata = args.metadata
        this.code = args.code
    }

    toProblemDetails(instance?: string): ProblemDetails {
        const problem: ProblemDetails = {
            type: this.type,
            title: this.title,
            status: this.status,
        }
        if (this.detail !== undefined) {
            problem.detail = this.detail
        }
        if (instance !== undefined) {
            problem.instance = instance
        }
        return problem
    }
}

export class ConfigError extends AppError {
    constructor(detail: string) {
        super({
            type: `${ERROR_TYPE_BASE_URI}:config`,
            title: "Configuration Error",
            status: 500,
            detail,
        })
    }
}

export class AuthError extends AppError {
    constructor(detail = "Missing or invalid credentials") {
        super({
            type: `${ERROR_TYPE_BASE_URI}:unauthorized`,
            title: "Unauthorized",
            status: 401,
            detail,
        })
    }
}

export class BadRequestError extends AppError {
    constructor(detail: string, metadata?: McpErrorMetadata) {
        super({
            type: `${ERROR_TYPE_BASE_URI}:bad-request`,
            title: "Bad Request",
            status: 400,
            detail,
            metadata,
        })
    }
}

export class NotFoundError extends AppError {
    constructor(detail: string, metadata?: McpErrorMetadata) {
        super({
            type: `${ERROR_TYPE_BASE_URI}:not-found`,
            title: "Not Found",
            status: 404,
            detail,
            metadata,
        })
    }
}

export class MethodNotAllowedError extends AppError {
    constructor(detail: string, metadata?: McpErrorMetadata) {
        super({
            type: `${ERROR_TYPE_BASE_URI}:method-not-allowed`,
            title: "Method Not Allowed",
            status: 405,
            detail,
            metadata,
        })
    }
}

export type HybridErrorCode =
    | "TRANSPORT_BUSY"
    | "ARRANGEMENT_NOT_ACTIVE"
    | "RENDER_BUSY"
    | "REALTIME_REQUIRES_BACKGROUND"
    | "INVALID_RANGE"
    | "PLAN_STALE"
    | "PLAN_NOT_FOUND"
    | "REQUEST_ID_CONFLICT"
    | "SET_IDENTITY_MISMATCH"
    | "OSC_UNAVAILABLE"
    | "OSC_PORT_IN_USE"
    | "OSC_WRITE_UNCERTAIN"
    | "CAPTURE_ROUTING_UNAVAILABLE"
    | "ARM_CONFLICT"
    | "ARTIFACT_STORAGE_UNAVAILABLE"
    | "UNEXPECTED_RECORDING"
    | "AUDIO_ARTIFACT_INVALID"
    | "PROCEDURE_NOT_ALLOWED"
    | "CAPTURE_CANCELLED"
    | "RECORDING_LIMIT_EXCEEDED"

export class HybridError extends AppError {
    readonly code: HybridErrorCode

    constructor(code: HybridErrorCode, detail: string, status = 409, metadata?: McpErrorMetadata) {
        super({
            type: `${ERROR_TYPE_BASE_URI}:hybrid`,
            title: "Hybrid Operation Error",
            status,
            detail,
            metadata,
            code,
        })
        this.code = code
    }
}

function errorCodeFor(error: AppError): string {
    if (error.code !== undefined) {
        return error.code
    }
    switch (error.name) {
        case "ConfigError":
            return "config"
        case "AuthError":
            return "unauthorized"
        case "BadRequestError":
            return "bad_request"
        case "NotFoundError":
            return "not_found"
        case "MethodNotAllowedError":
            return "method_not_allowed"
        default:
            return "application_error"
    }
}

function appendMcpMetadata(target: McpError, metadata: McpErrorMetadata | undefined): McpError {
    if (metadata?.hint !== undefined) {
        target.hint = metadata.hint
    }
    if (metadata?.validProperties !== undefined) {
        target.validProperties = metadata.validProperties
    }
    if (metadata?.validRelationships !== undefined) {
        target.validRelationships = metadata.validRelationships
    }
    if (metadata?.validStartLabels !== undefined) {
        target.validStartLabels = metadata.validStartLabels
    }
    if (metadata?.validDeviceNames !== undefined) {
        target.validDeviceNames = metadata.validDeviceNames
    }
    return target
}

export function toMcpError(error: unknown): McpError {
    if (error instanceof AppError) {
        return appendMcpMetadata(
            {
                error: errorCodeFor(error),
                detail: error.detail ?? error.title,
            },
            error.metadata,
        )
    }
    const detail = error instanceof Error ? error.message : String(error)
    return { error: "internal_error", detail }
}

export function toProblemDetails(error: unknown, instance?: string): ProblemDetails {
    if (error instanceof AppError) {
        return error.toProblemDetails(instance)
    }
    const detail = error instanceof Error ? error.message : String(error)
    const problem: ProblemDetails = {
        type: "about:blank",
        title: "Internal Server Error",
        status: 500,
        detail,
    }
    if (instance !== undefined) {
        problem.instance = instance
    }
    return problem
}
