// Serves the last `next build`, for the scripts that check it. Run the build first.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = createServer().once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

async function waitFor(url, server) {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error("next start ended before answering");
    try {
      return await fetch(url, { redirect: "manual" });
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error("next start did not answer");
}

/** Runs `check` with the address of the server, and always stops it. */
export async function withServer(check) {
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const server = spawn(process.execPath, [next, "start", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: root,
    // Vite, which some of these scripts use, sets another value.
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "ignore", "inherit"],
  });
  try {
    await waitFor(origin, server);
    return await check(origin);
  } finally {
    server.kill();
  }
}

/** Only what the server sends as markup: scripts repeat the texts of the page. */
export const markup = (html) => html.replace(/<script\b[\s\S]*?<\/script>/g, "");

export const unescape = (text) =>
  text.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
