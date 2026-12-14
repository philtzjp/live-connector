export function bigintToJsonValue(value: bigint): number | string {
    if (value >= BigInt(Number.MIN_SAFE_INTEGER) && value <= BigInt(Number.MAX_SAFE_INTEGER)) {
        return Number(value)
    }
    return value.toString(10)
}

export function jsonReplacer(_key: string, value: unknown): unknown {
    if (typeof value === "bigint") {
        return bigintToJsonValue(value)
    }
    return value
}

export function stringifyJson(value: unknown, space?: number): string {
    return space === undefined
        ? JSON.stringify(value, jsonReplacer)
        : JSON.stringify(value, jsonReplacer, space)
}
