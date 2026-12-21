// Visits every external link of the last `next build`. By hand, not in the CI: it depends on
// other sites. Run the build first.
import { readFileSync } from "node:fs";
import { markup, root, unescape, withServer } from "./build-server.mjs";

/** These answer an error to any script: a person has to open them. */
const BY_HAND = ["linkedin.com"];

const { routes } = JSON.parse(readFileSync(`${root}.next/prerender-manifest.json`, "utf8"));
const pages = Object.keys(routes).filter((path) => /^\/(es|en)(\/|$)/.test(path));

const links = await withServer(async (origin) => {
  const found = new Map();
  for (const path of pages) {
    const html = markup(await (await fetch(`${origin}${path}`)).text());
    // The site itself may not be public yet; `npm run smoke` checks its pages.
    const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
    const own = [origin, canonical && new URL(canonical).origin];
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="(https?:[^"]*)"/g)) {
      const url = new URL(unescape(href));
      if (own.includes(url.origin)) continue;
      url.hash = "";
      if (!found.has(url.href)) found.set(url.href, path);
    }
  }
  return found;
});

async function visit(url) {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)" },
      signal: AbortSignal.timeout(20_000),
    });
    await response.body?.cancel();
    return response.status;
  } catch {
    return "sin respuesta";
  }
}

const isByHand = (url) => BY_HAND.some((host) => new URL(url).hostname === host || new URL(url).hostname.endsWith(`.${host}`));
const all = [...links];
const results = await Promise.all(all.map(async ([url, from]) => ({ url, from, status: isByHand(url) ? "a mano" : await visit(url) })));
if (results.length === 0) {
  console.error("No se encontró ningún enlace externo");
  process.exitCode = 1;
}
for (const { url, from, status } of results) {
  console.log(`${status} · ${url} · en ${from}`);
  if (status !== 200 && status !== "a mano") process.exitCode = 1;
}
