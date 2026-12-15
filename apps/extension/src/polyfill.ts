import { Blob } from "node:buffer";
import {
  ByteLengthQueuingStrategy,
  CountQueuingStrategy,
  ReadableStream,
  TransformStream,
  WritableStream,
} from "node:stream/web";
import { URL, URLSearchParams } from "node:url";
import { TextDecoder, TextEncoder } from "node:util";

import { FormData, fetch, Headers, Request, Response } from "undici";

const target = globalThis as unknown as Record<string, unknown>;

function provide(name: string, value: unknown): void {
  if (target[name] === undefined) {
    target[name] = value;
  }
}

provide("Request", Request);
provide("Response", Response);
provide("Headers", Headers);
provide("FormData", FormData);
provide("fetch", fetch);
provide("Blob", Blob);
provide("ReadableStream", ReadableStream);
provide("WritableStream", WritableStream);
provide("TransformStream", TransformStream);
provide("ByteLengthQueuingStrategy", ByteLengthQueuingStrategy);
provide("CountQueuingStrategy", CountQueuingStrategy);
provide("TextEncoder", TextEncoder);
provide("TextDecoder", TextDecoder);
provide("URL", URL);
provide("URLSearchParams", URLSearchParams);
provide("queueMicrotask", (callback: () => void) => {
  Promise.resolve().then(callback);
});
