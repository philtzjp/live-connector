import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"

type ToolResult = { content: { type: string; text: string }[]; isError?: boolean }
type ToolHandler = (args: Record<string, unknown>) => ToolResult | Promise<ToolResult>

export type CapturedTool = {
    name: string
    config: Record<string, unknown>
    handler: ToolHandler
}

export type ToolCallResult = { isError: boolean; json: unknown }

export class FakeMcpServer {
    readonly tools = new Map<string, CapturedTool>()

    registerTool(name: string, config: Record<string, unknown>, handler: ToolHandler): void {
        this.tools.set(name, { name, config, handler })
    }

    asMcpServer(): McpServer {
        return this as unknown as McpServer
    }

    async call(name: string, args: Record<string, unknown> = {}): Promise<ToolCallResult> {
        const tool = this.tools.get(name)
        if (tool === undefined) {
            throw new Error(`tool "${name}" is not registered`)
        }
        const result = await tool.handler(args)
        const text = result.content.map((part) => part.text).join("")
        return { isError: result.isError ?? false, json: JSON.parse(text) }
    }

    async callValidated(name: string, args: Record<string, unknown> = {}): Promise<ToolCallResult> {
        const tool = this.tools.get(name)
        if (tool === undefined) {
            throw new Error(`tool "${name}" is not registered`)
        }
        const shape = tool.config.inputSchema as z.ZodRawShape | undefined
        const parsed = shape === undefined ? args : z.object(shape).parse(args)
        const result = await tool.handler(parsed as Record<string, unknown>)
        const text = result.content.map((part) => part.text).join("")
        return { isError: result.isError ?? false, json: JSON.parse(text) }
    }
}
