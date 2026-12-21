// Serves the last `next build` and checks every page it generated. Run the build first.
import { existsSync, globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { runnerImport } from "vite";
import { markup, root, unescape, withServer } from "./build-server.mjs";

const LOCALES = ["es", "en"];
const readJson = (file) => JSON.parse(readFileSync(`${root}${file}`, "utf8"));
const messages = LOCALES.map((locale) => readJson(`messages/${locale}.json`).NotFound.title);
/** The notice of an English page that shows Spanish text. */
const fallbacks = ["Case", "About"].map((group) => readJson("messages/en.json")[group].fallback);

const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

/** Every page must be prerendered, without a fallback that renders on request. */
function generatedPages() {
  const manifest = readJson(".next/prerender-manifest.json");
  const routes = Object.keys(readJson(".next/app-path-routes-manifest.json"))
    .filter((file) => file.endsWith("/page"))
    .map((file) => file.slice(0, -"/page".length) || "/");
  const sources = new Set(Object.values(manifest.routes).map(({ srcRoute }) => srcRoute));
  for (const route of routes) {
    const fallback = manifest.dynamicRoutes[route]?.fallback;
    check(sources.has(route) || route in manifest.routes, `${route}: not prerendered`);
    check(!route.includes("[") || fallback === false, `${route}: renders on request`);
  }
  return Object.keys(manifest.routes).filter((path) => /^\/(es|en)(\/|$)/.test(path));
}

const langOf = (html) => /<html[^>]*\slang="([^"]*)"/.exec(html)?.[1];

const ELK_MARK = "org.eclipse.elk";
const ISLAND_MARK = "diagram-controls";
const ISLAND_LIMIT = 15 * 1024;

/** What diagrams add to the client: a small island, and never the layout engine. */
function checkClientCode() {
  const elk = readFileSync(createRequire(import.meta.url).resolve("elkjs/lib/elk.bundled.js"), "utf8");
  check(elk.includes(ELK_MARK), "elkjs: the mark to look for is gone, update it");
  const scripts = globSync(`${root}.next/static/**/*.js`).map((file) => readFileSync(file, "utf8"));
  check(scripts.length > 0, "no client scripts found");
  check(!scripts.some((code) => code.includes(ELK_MARK)), "elkjs: reaches the client");
  const size = scripts
    .filter((code) => code.includes(ISLAND_MARK))
    .reduce((sum, code) => sum + gzipSync(code).length, 0);
  check(size > 0, "diagram island: not found");
  check(size <= ISLAND_LIMIT, `diagram island: ${size} bytes compressed, over ${ISLAND_LIMIT}`);
  return size;
}

/** The functions of the deploy must not carry entries, some of them left out of the site. */
function checkTraces() {
  const traces = globSync(`${root}.next/**/*.nft.json`);
  check(traces.length > 0, "no traces of server files found");
  const content = path.join(root, "content") + path.sep;
  for (const trace of traces) {
    const files = JSON.parse(readFileSync(trace, "utf8")).files.map((file) => path.resolve(path.dirname(trace), file));
    check(!files.some((file) => file.startsWith(content)), `${path.relative(root, trace)}: includes content/`);
  }
}

/** Runs before the first paint only from the <head>, and not deferred. */
const themeInHead = (html) => {
  const head = html.slice(0, html.indexOf("</head>"));
  return /<script>[^<]*dataset\.theme[^<]*<\/script>/.test(head);
};

/** Without JavaScript the drawings are already there, for screen and for paper. */
function checkDrawings(route, html) {
  const slug = /\/projects\/([^/]+)$/.exec(route)?.[1];
  if (!slug || !existsSync(`${root}content/diagrams/${slug}.yaml`)) return 0;
  const drawings = [...markup(html).matchAll(/<svg\b[^>]*\sclass="dg ([\w-]+)"[\s\S]*?<\/svg>/g)];
  const drawingOf = (name) => drawings.find(([, kind]) => kind === name)?.[0] ?? "";
  const isOff = (name) => /class="[^"]*\bis-off\b/.test(drawingOf(name));
  // The view of a phone is another drawing if the final stage retires something.
  const phone = isOff("dg-vertical") ? ["dg-vertical-final"] : [];
  for (const name of ["dg-horizontal", "dg-vertical", "dg-print", ...phone]) {
    const drawing = drawingOf(name);
    check(/data-node=/.test(drawing) && /data-flow=/.test(drawing), `${route}: ${name} missing`);
  }
  const paper = /<figure\b[^>]*class="diagram-print"[\s\S]*?<\/figure>/.exec(markup(html))?.[0] ?? "";
  // The visible text, not only the link: nobody can click on paper.
  if (site) check(paper.includes(`>${site}${route}</a>`), `${route}: no address on paper`);
  else check(!paper.includes("<a "), `${route}: an address on paper without SITE_URL`);
  for (const name of ["dg-print", ...phone]) check(!isOff(name), `${route}: ${name} draws what is retired`);
  return 1;
}

const pages = generatedPages();
check(pages.length > 0, "no pages generated");
checkTraces();
for (const path of pages) {
  const twin = path.replace(/^\/(es|en)/, (_, locale) => (locale === "es" ? "/en" : "/es"));
  check(pages.includes(twin), `${path}: missing in the other language`);
}

const { SITE_URL: site } = (
  await runnerImport(`${root}src/config/site.ts`, { root, configFile: false, envDir: false, logLevel: "silent" })
).module;

/** Values of an attribute in the tags that have some others, such as `rel="canonical"`. */
const tags = (html, name, has) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))]
    .map(([tag]) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), unescape(value)])))
    .filter((tag) => Object.entries(has).every(([key, value]) => tag[key] === value));

/** Canonical, languages and Open Graph of every page, the sitemap and robots.txt. */
async function checkAddresses(get, htmlOf) {
  const robots = await get("/robots.txt");
  check(robots.status === 200, `/robots.txt: ${robots.status}`);
  const sitemap = await get("/sitemap.xml");
  check(sitemap.status === 200, `/sitemap.xml: ${sitemap.status}`);
  if (!site) {
    // Nothing shows a made-up address, not even the one Next.js falls back to.
    for (const [path, html] of htmlOf) {
      const addresses = [...tags(html, "link", { rel: "canonical" }), ...tags(html, "link", { rel: "alternate" }), ...tags(html, "meta", { property: "og:url" }), ...tags(html, "meta", { property: "og:image" })];
      check(addresses.length === 0, `${path}: has addresses without SITE_URL`);
    }
    return 0;
  }
  const alternates = new Map();
  const images = new Set();
  for (const [path, html] of htmlOf) {
    const canonicals = tags(html, "link", { rel: "canonical" }).map(({ href }) => href);
    const languages = Object.fromEntries(tags(html, "link", { rel: "alternate" }).map((tag) => [tag.hreflang, tag.href]));
    // An English page that shows Spanish text belongs to the Spanish one.
    const english = htmlOf.get(path.replace(/^\/es/, "/en")) ?? "";
    const translated = !fallbacks.some((notice) => unescape(english).includes(notice));
    const own = translated ? path : path.replace(/^\/en/, "/es");
    check(Boolean(languages.en) === translated, `${path}: hreflang en does not match its translation`);
    check(canonicals.length === 1 && canonicals[0] === site + own, `${path}: wrong canonical`);
    check(languages.es === site + path.replace(/^\/en/, "/es"), `${path}: wrong hreflang es`);
    check(!languages.en || languages.en === site + path.replace(/^\/es/, "/en"), `${path}: wrong hreflang en`);
    check(languages["x-default"] === languages.es, `${path}: wrong hreflang x-default`);
    alternates.set(site + path, languages);
    check(tags(html, "meta", { property: "og:url" })[0]?.content === site + own, `${path}: wrong og:url`);
    check(tags(html, "meta", { name: "description" })[0]?.content, `${path}: no description`);
    const image = tags(html, "meta", { property: "og:image" })[0]?.content;
    check(image?.startsWith(`${site}/`), `${path}: no og:image`);
    if (image) images.add(image);
  }
  for (const [url, languages] of alternates) {
    for (const twin of Object.values(languages)) {
      const back = alternates.get(twin);
      check(JSON.stringify(back) === JSON.stringify(languages), `${url}: hreflang is not reciprocal`);
    }
  }
  for (const image of images) {
    const { status, headers } = await get(image.slice(site.length));
    check(status === 200 && headers.get("content-type") === "image/png", `${image}: not an image`);
  }
  check(robots.html.includes(`Sitemap: ${site}/sitemap.xml`), "/robots.txt: no sitemap");
  const listed = [...sitemap.html.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => url).sort();
  const expected = [...alternates].filter(([url, languages]) => Object.values(languages).includes(url)).map(([url]) => url).sort();
  check(JSON.stringify(listed) === JSON.stringify(expected), "/sitemap.xml: not the pages of the site");
  return listed.length;
}

await withServer(async (origin) => {
  const get = async (path) => {
    const response = await fetch(`${origin}${path}`, { redirect: "manual" });
    check(!response.headers.has("set-cookie"), `${path}: sets a cookie`);
    return { status: response.status, headers: response.headers, html: await response.text() };
  };

  const home = await get("/");
  check(home.status === 307, `/: ${home.status} instead of 307`);
  check(home.headers.get("location") === "/es", "/: does not redirect to /es");

  const links = new Map();
  const anchors = [];
  const htmlOf = new Map();
  const ids = new Map();
  let diagrams = 0;
  for (const path of pages) {
    const { status, html } = await get(path);
    check(status === 200, `${path}: ${status}`);
    check(langOf(html) === path.slice(1, 3), `${path}: wrong <html lang>`);
    htmlOf.set(path, markup(html));
    check(themeInHead(html), `${path}: no theme script in the <head>`);
    diagrams += checkDrawings(path, html);
    const found = [...markup(html).matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id);
    check(new Set(found).size === found.length, `${path}: repeated id`);
    ids.set(path, new Set(found));
    for (const [, href] of markup(html).matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
      const url = new URL(href, `${origin}${path}`);
      if (url.origin !== origin) continue;
      links.set(url.pathname, path);
      if (url.hash) anchors.push({ to: url.pathname, id: decodeURIComponent(url.hash.slice(1)), from: path });
    }
  }

  for (const path of ["/es/no-existe", "/en/no-existe", "/es/projects/no-existe", "/no-existe"]) {
    const { status, html } = await get(path);
    check(status === 404, `${path}: ${status} instead of 404`);
    check(langOf(html) === "es", `${path}: wrong <html lang>`);
    check(themeInHead(html), `${path}: no theme script in the <head>`);
    for (const text of messages) check(markup(html).includes(text), `${path}: text missing`);
  }

  for (const [link, from] of links) {
    if (!pages.includes(link)) check((await get(link)).status === 200, `${link}: broken, in ${from}`);
  }
  for (const path of pages) check(links.has(path), `${path}: no page links to it`);

  check(anchors.length > 0, "no anchors found");
  for (const { to, id, from } of anchors) check(ids.get(to)?.has(id), `${to}#${id}: no such id, in ${from}`);

  const listed = await checkAddresses(get, htmlOf);
  const island = diagrams > 0 ? checkClientCode() : 0;

  if (failures.length === 0) {
    console.log(`${pages.length} pages and ${links.size} internal links and ${anchors.length} anchors checked`);
    console.log(site ? `${listed} pages in the sitemap, with canonical and hreflang` : "SITE_URL is missing: no canonical, hreflang nor sitemap");
    if (diagrams > 0) console.log(`${diagrams} pages with a diagram; island of ${island} bytes compressed`);
  }
});

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
