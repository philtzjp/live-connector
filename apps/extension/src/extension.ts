import { initialize } from "@ableton-extensions/sdk";
import type { ActivationContext } from "@ableton-extensions/sdk";
import { loadEnv } from "@live-connector/env";
import { createLogger } from "@live-connector/log";

import { API_VERSION } from "./deps.ts";
import { installCrashGuard } from "./runtime/crash-guard.ts";
import { HybridRuntime } from "./runtime/runtime.ts";
import { startMcpHttpServer } from "./server/http.ts";

const log = createLogger("extension");
const runtime_log = createLogger("runtime");

export function activate(activation: ActivationContext): void {
  installCrashGuard(log);

  const context = initialize(activation, API_VERSION);
  const env = loadEnv();
  const runtime = new HybridRuntime(env, runtime_log);

  void runtime.start();

  startMcpHttpServer({ deps: { context, log, runtime }, env, log })
    .then((info) => log.info("live-connector ready", info))
    .catch((error) => log.error("Failed to start MCP server", { error: String(error) }));
}
