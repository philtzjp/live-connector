import type { ExtensionContext } from "@ableton-extensions/sdk";
import type { Logger } from "@live-connector/log";

import type { HybridRuntime } from "./runtime/runtime.ts";

export const API_VERSION = "1.0.0" as const;

export type TargetApiVersion = typeof API_VERSION;

export type ServerDeps = {
  context: ExtensionContext<typeof API_VERSION>;
  log: Logger;
  runtime: HybridRuntime;
};
