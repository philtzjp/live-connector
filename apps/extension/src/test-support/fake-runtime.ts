import { loadEnv } from "@live-connector/env";
import { createLogger } from "@live-connector/log";

import { HybridRuntime } from "../runtime/runtime.ts";
import type { RuntimeOptions } from "../runtime/runtime.ts";
import { buildFakeOscTransport } from "./fake-osc.ts";
import type { FakeOscState } from "./fake-osc.ts";

export function createSdkOnlyRuntime(source: NodeJS.ProcessEnv = {}): HybridRuntime {
  return new HybridRuntime(loadEnv(source), createLogger("test"));
}

export function createFakeOscRuntime(
  state: FakeOscState,
  source: NodeJS.ProcessEnv = { LIVE_CONNECTOR_OSC_ENABLED: "true" },
  extra: RuntimeOptions = {},
): HybridRuntime {
  const options: RuntimeOptions = {
    transportFactory: (settings, log) => buildFakeOscTransport(settings, log, state),
    ...extra,
  };
  return new HybridRuntime(loadEnv(source), createLogger("test"), options);
}
