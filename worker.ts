/**
 * The Worker's entry: OpenNext's generated worker, with search engines and AI crawlers reported to Open
 * Analytics once their answer is ready, with its status (crawlers.ts). Everything else is OpenNext's, unchanged.
 */
// `.open-next/worker.js` is generated at build time, so it may not exist yet when this is type-checked,
// and is untyped once it does. Only an ignore covers both.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { default as handler } from "./.open-next/worker.js";
import { reportCrawler } from "./crawlers";

type Context = { waitUntil(promise: Promise<unknown>): void };
type Handler = { fetch(request: Request, env: unknown, ctx: Context): Promise<Response> };

const site = handler as Handler;

export default {
  async fetch(request: Request, env: unknown, ctx: Context) {
    let status = 500;
    try {
      const response = await site.fetch(request, env, ctx);
      status = response.status;
      return response;
    } finally {
      reportCrawler(request, env, ctx, status);
    }
  },
};
