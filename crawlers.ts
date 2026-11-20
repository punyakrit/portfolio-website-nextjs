/**
 * Reports visits from search engines and AI crawlers (ChatGPT, Claude, Perplexity, Google, GPTBot…) to Open
 * Analytics, which shows them under "AI crawlers" on the dashboard. Crawlers fetch pages without running the
 * tracking script, so the Worker reports them instead.
 *
 * Only requests whose user agent names a known crawler are sent (the list matches Open Analytics'
 * src/shared/bots.ts), in the background after the response, and a failure never touches the page.
 * The response code goes too, so the Search & AI tab can list pages crawlers find missing (404) or broken.
 * Needs the site's key as the OPEN_ANALYTICS_KEY secret (`npx wrangler secret put OPEN_ANALYTICS_KEY`;
 * the key is in the dashboard under Settings → AI crawlers). Without it, this does nothing.
 */
const ENDPOINT = "https://analytics.punyakrit.dev/api/v1/crawls";
const CRAWLERS = /cohere-training-data-crawler|meta-externalfetcher|meta-externalagent|Claude-SearchBot|Perplexity-User|MistralAI-User|DuckAssistBot|OAI-SearchBot|PerplexityBot|ChatGPT-User|anthropic-ai|Claude-User|GoogleOther|DuckDuckBot|Baiduspider|Bytespider|Googlebot|YandexBot|ClaudeBot|Amazonbot|cohere-ai|Applebot|PetalBot|Timpibot|bingbot|Diffbot|YouBot|GPTBot|AI2Bot|CCBot/i;
/** Build files, images, fonts, styles and scripts. Pages, robots.txt, sitemap.xml and llms.txt are reported. */
const ASSET = /^\/(?:_next|_astro|cdn-cgi)\/|\.(?:png|jpe?g|gif|svg|webp|avif|ico|css|js|mjs|map|woff2?|ttf|mp4|webm)$/i;

type CrawlerEnv = { OPEN_ANALYTICS_KEY?: string };
type WaitUntil = { waitUntil(promise: Promise<unknown>): void };

export function reportCrawler(request: Request, env: unknown, ctx: WaitUntil, status?: number): void {
  const key = (env as CrawlerEnv | undefined)?.OPEN_ANALYTICS_KEY;
  const userAgent = request.headers.get("user-agent") ?? "";
  if (!key || (request.method !== "GET" && request.method !== "HEAD") || !CRAWLERS.test(userAgent)) return;
  const { pathname } = new URL(request.url);
  if (ASSET.test(pathname)) return;
  const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? null;
  ctx.waitUntil(
    fetch(ENDPOINT, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ user_agent: userAgent, path: pathname, country, status }),
    }).catch(() => undefined),
  );
}
