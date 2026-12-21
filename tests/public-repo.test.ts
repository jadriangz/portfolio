import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { environment, repository, temporaryDir } from "./git-helpers";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCRIPT = path.join(ROOT, "scripts/scan-blocklist.mjs");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

describe("README", { timeout: 30_000 }, () => {
  // A copy without Git has no files to list.
  it.skipIf(!existsSync(path.join(ROOT, ".git")))("has an example list that matches nothing here", () => {
    const [line] = /^export ANON_BLOCKLIST=.*$/m.exec(read("README.md")) ?? [];
    expect(line).toBeDefined();
    const { status, stdout, stderr } = spawnSync(
      "sh",
      ["-c", `${line}\n"$0" "$1" --tree`, process.execPath, SCRIPT],
      { cwd: ROOT, env: environment({ ANON_BLOCKLIST: undefined }), encoding: "utf8" },
    );
    expect([status, stderr]).toEqual([0, ""]);
    expect(stdout).toContain("Sin coincidencias");
  });
});

describe("build in Vercel", { timeout: 30_000 }, () => {
  /** Runs the command of vercel.json as Vercel does: in a shallow clone, with its variables. */
  function build(text: string, terms: string | undefined) {
    const { dir, git, write, commit } = repository();
    write("package.json", JSON.stringify({ scripts: { "scan:blocklist": `"${process.execPath}" "${SCRIPT}"`, build: "touch compiled" } }));
    write("src/a.ts", text);
    commit();
    const clone = path.join(temporaryDir(), "clone");
    git("clone", "--depth=10", `file://${dir}`, clone);
    const { status } = spawnSync("sh", ["-c", JSON.parse(read("vercel.json")).buildCommand], {
      cwd: clone,
      env: environment({ ANON_BLOCKLIST: terms }),
    });
    return { passed: status === 0, compiled: existsSync(path.join(clone, "compiled")) };
  }

  it("compiles only after a clean scan of every file, not only of content/", () => {
    expect(build("// Limpio", "acme ficticia")).toEqual({ passed: true, compiled: true });
    expect(build("// Acme Ficticia", "acme ficticia")).toEqual({ passed: false, compiled: false });
    expect(build("// Limpio", undefined)).toEqual({ passed: false, compiled: false });
  });

  it("runs the scripts that this repository has", () => {
    const { scripts } = JSON.parse(read("package.json"));
    expect(scripts["scan:blocklist"]).toBe("node scripts/scan-blocklist.mjs");
    expect(scripts.build).toBe("next build");
  });
});
