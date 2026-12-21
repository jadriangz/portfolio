import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach } from "vitest";

export const TERMS = "acme ficticia, zqx";

const temporary: string[] = [];
afterEach(() => {
  for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true });
});

export function environment(extra: Environment) {
  const env: NodeJS.ProcessEnv = { ...process.env, ANON_BLOCKLIST: TERMS };
  // The identity and the settings of this computer must not matter.
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return { ...env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_SYSTEM: "/dev/null", ...extra };
}

export function temporaryDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "portfolio-git-"));
  temporary.push(dir);
  return dir;
}

export type Environment = Record<string, string | undefined>;

/** A repository with a clean first commit. */
export function repository() {
  const dir = temporaryDir();
  const git = (...args: string[]) => {
    const { status, stdout, stderr } = spawnSync("git", args, {
      cwd: dir,
      env: environment({}),
      encoding: "utf8",
    });
    if (status !== 0) throw new Error(stderr);
    return stdout.trim();
  };
  const write = (file: string, text: string | Buffer) => {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  };
  const commit = (message = "demo") => {
    git("add", "-A");
    git("commit", "--allow-empty", "-m", message);
    return git("rev-parse", "HEAD");
  };
  git("init", "-b", "main");
  git("config", "user.name", "Demo");
  git("config", "user.email", "demo@example.com");
  write("a.txt", "Texto con azqxo.\n");
  const first = commit();
  return { dir, git, write, commit, first };
}
