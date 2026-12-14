export type ScalarValue = string | number | boolean | null

export type NodePattern = {
    variable: string | null
    label: string | null
    properties: Record<string, ScalarValue>
}

export type RelationshipPattern = {
    types: string[]
    minHops: number
    maxHops: number
}

export type PatternPart = {
    start: NodePattern
    chain: { relationship: RelationshipPattern; node: NodePattern }[]
}

export type ComparisonOperator =
    | "="
    | "<>"
    | "<"
    | ">"
    | "<="
    | ">="
    | "CONTAINS"
    | "STARTS_WITH"
    | "IN"

export type PropertyRef = {
    variable: string
    property: string
}

export type ComparisonExpr = {
    kind: "comparison"
    left: PropertyRef
    operator: ComparisonOperator
    right: ScalarValue | ScalarValue[]
}

export type LogicalExpr = {
    kind: "logical"
    operator: "AND" | "OR"
    left: WhereExpr
    right: WhereExpr
}

export type NotExpr = {
    kind: "not"
    expr: WhereExpr
}

export type WhereExpr = ComparisonExpr | LogicalExpr | NotExpr

export type AggregateFunc = "count" | "min" | "max" | "avg" | "sum"

export type AggregateArg =
    | { kind: "star" }
    | { kind: "variable"; variable: string }
    | { kind: "property"; variable: string; property: string }

export type AggregateItem = {
    kind: "aggregate"
    func: AggregateFunc
    arg: AggregateArg
    alias: string
}

export type ReturnItem =
    | { kind: "all" }
    | { kind: "variable"; variable: string }
    | { kind: "property"; variable: string; property: string }
    | AggregateItem

export type OrderKey =
    | { kind: "variable"; variable: string }
    | { kind: "property"; variable: string; property: string }
    | AggregateItem

export type OrderItem = {
    key: OrderKey
    direction: "ASC" | "DESC"
}

export type Query = {
    pattern: PatternPart
    where: WhereExpr | null
    distinct: boolean
    returns: ReturnItem[]
    orderBy: OrderItem[]
    skip: number | null
    limit: number | null
}

export type WriteValue = ScalarValue | ScalarValue[] | Record<string, ScalarValue>[]

export type MatchClause = {
    pattern: PatternPart
    where: WhereExpr | null
}

export type SetAssignment = {
    variable: string
    property: string
    value: WriteValue
}

export type SetStatement = {
    kind: "set"
    match: MatchClause
    assignments: SetAssignment[]
}

export type CreateNodePattern = NodePattern & {
    createProperties: Record<string, WriteValue>
}

export type CreateStatement = {
    kind: "create"
    match: MatchClause | null
    anchorVariable: string | null
    relationshipType: string | null
    node: CreateNodePattern
}

export type DeleteStatement = {
    kind: "delete"
    match: MatchClause
    variable: string
}

export type CopyStatement = {
    kind: "copy"
    match: MatchClause
    variable: string
}

export type ReadStatement = {
    kind: "read"
    query: Query
}

export type ProcedureArgument = ScalarValue

export type CallStatement = {
    kind: "call"
    procedure: string
    args: ProcedureArgument[]
}

export type Statement =
    | ReadStatement
    | SetStatement
    | CreateStatement
    | DeleteStatement
    | CopyStatement
    | CallStatement
