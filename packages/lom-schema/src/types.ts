export type PropertyType = "number" | "string" | "boolean" | "number[]" | "string[]" | "enum"

export type PropertyAccess = "r" | "rw"

export type PropertyDef = {
    name: string
    type: PropertyType
    access: PropertyAccess
    enumValues?: string[]
    description?: string
}

export type NodeLabelDef = {
    label: string
    extends?: string
    abstract?: boolean
    properties: PropertyDef[]
    description?: string
}

export type RelationshipDef = {
    type: string
    from: string
    to: string
    array: boolean
    description?: string
}

export type ProcedureDef = {
    name: string
    args: string
    effect: "runtime" | "write"
    undoable: "none"
    requiresConfirm: boolean
}

export type QueryContract = {
    grammar: string
    start_labels: string[]
    time_coordinates: {
        absolute: string
        relative: string
    }
    read: {
        tool: string
        return_contract: string
        allowed_returns: string[]
    }
    write: {
        tool: string
        target_resolution: string
        set_properties: Record<string, string[]>
        create_patterns: string[]
        delete_labels: string[]
        copy_labels: string[]
        undoable_levels: {
            full: string
            partial: string
            none: string
        }
        guards: {
            preview: string
            confirm: string
            no_match: string
        }
    }
    procedure: {
        tool: string
        grammar: string
        allowed: ProcedureDef[]
        guards: {
            literals_only: string
            preview: string
            confirm: string
            lock: string
        }
    }
    virtual_labels: {
        WriteEvent: string
        RenderJob: string
        Transport: string
    }
}

export type LomSchema = {
    version: string
    nodes: NodeLabelDef[]
    relationships: RelationshipDef[]
}
