import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { environment, repository, temporaryDir, type Environment } from "./git-helpers";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const EMAIL = "demo@users.noreply.github.com";

/** A private repository with the real scripts, and an empty public one. */
function pair() {
  const source = repository();
  for (const file of ["scripts/release.mjs", "scripts/scan-blocklist.mjs", "scripts/terms.mjs", ...["blocklist", "errors", "rendered"].map((name) => `src/lib/content/${name}.ts`)]) {
    mkdirSync(path.dirname(path.join(source.dir, file)), { recursive: true });
    copyFileSync(path.join(ROOT, file), path.join(source.dir, file));
  }
  symlinkSync(path.join(ROOT, "node_modules"), path.join(source.dir, "node_modules"));
  source.write(".gitignore", "/node_modules\n.env*\n*.log\n");
  const version = (value: string) => source.write("package.json", JSON.stringify({ version: value, type: "module" }));
  version("0.9.0");
  source.git("remote", "add", "origin", "git@demo:demo/portfolio-dev.git");
  source.commit("private work");

  const dir = temporaryDir();
  const git = (...args: string[]) => {
    const { status, stdout, stderr } = spawnSync("git", args, { cwd: dir, env: environment({}), encoding: "utf8" });
    if (status !== 0) throw new Error(stderr);
    return stdout.trim();
  };
  git("init", "-b", "main");
  git("config", "user.name", "Demo");
  git("config", "user.email", EMAIL);
  git("remote", "add", "origin", "https://demo.example/demo/portfolio.git");

  const release = (name = "v0.9.0", target = dir, env: Environment = {}) => {
    const { status, stdout, stderr } = spawnSync(
      process.execPath,
      [path.join(source.dir, "scripts/release.mjs"), name, target],
      { env: environment(env), encoding: "utf8" },
    );
    expect(stdout + stderr).not.toMatch(/acme|ficticia|zqx/i);
    return { status, stdout, stderr: stderr.trim() };
  };
  const count = () => git("rev-list", "--all").split("\n").filter(Boolean).length;
  const same = () => git("rev-parse", "HEAD^{tree}") === source.git("rev-parse", "HEAD^{tree}");
  return { source: { ...source, version }, dir, git, release, count, same };
}

describe("release", { timeout: 30_000 }, () => {
  it("adds one commit per release, with the same files and nothing of the private history", () => {
    const { source, dir, git, release, count, same } = pair();
    source.write("viejo.txt", "Texto\n");
    source.write("forzado.log", "Texto\n");
    source.git("add", "-f", "forzado.log");
    source.write("raro [a]*.txt", "Texto\n");
    source.commit();
    // Not of the release: it must stay as it is, and out of the commit.
    writeFileSync(path.join(dir, ".git/info/exclude"), "propio.txt\n");
    writeFileSync(path.join(dir, "propio.txt"), "Texto\n");

    const first = release();
    expect(first).toMatchObject({ status: 0, stderr: "" });
    expect(first.stdout).toContain("push origin main");
    expect([count(), same(), git("log", "-1", "--format=%s %ae")]).toEqual([1, true, `release v0.9.0 ${EMAIL}`]);
    expect(git("ls-files")).toContain("forzado.log");

    source.git("rm", "viejo.txt");
    source.write("nuevo/a.txt", "Texto\n");
    source.version("0.9.1");
    source.commit();
    expect(release("v0.9.1")).toMatchObject({ status: 0 });
    expect([count(), same(), git("status", "--porcelain")]).toEqual([2, true, ""]);
    expect(existsSync(path.join(dir, "viejo.txt"))).toBe(false);
    expect(readFileSync(path.join(dir, "propio.txt"), "utf8")).toBe("Texto\n");

    const hidden = source.git("rev-list", "--all").split("\n");
    for (const id of git("rev-list", "--all").split("\n")) expect(hidden).not.toContain(id);
    for (const id of hidden) expect(() => git("cat-file", "-e", id)).toThrow();
  });

  it("does not mind a term that only the private history has", () => {
    const { source, release } = pair();
    source.write("a.txt", "Acme Ficticia\n");
    source.commit("De Acme Ficticia");
    source.write("a.txt", "Limpio\n");
    source.commit();
    expect(release().status).toBe(0);
  });

  it("makes no commit if a file has a term", () => {
    const { source, dir, release, count } = pair();
    source.write("docs/a.md", "Texto.\n\n**Acme** Ficticia\n");
    source.commit();
    const { status, stderr } = release();
    expect([status, count(), existsSync(path.join(dir, "docs"))]).toEqual([1, 0, false]);
    expect(stderr).toBe("docs/a.md:3 · BLOCKLIST_MATCH\nNo se hizo ningún commit");
  });

  it("makes no commit if its author has a term, first or not", () => {
    const { source, dir, git, release, count } = pair();
    git("config", "user.name", "Acme Ficticia");
    expect(release().stderr).toMatch(/\(autor o mensaje\) · BLOCKLIST_MATCH\nNo se hizo ningún commit$/);
    expect([count(), git("status", "--porcelain"), existsSync(path.join(dir, "package.json"))]).toEqual([0, "", false]);
    git("config", "user.name", "Demo");
    expect(release().status).toBe(0);
    source.version("0.9.1");
    source.commit();
    git("config", "user.name", "Acme Ficticia");
    expect(release("v0.9.1").status).toBe(1);
    expect([count(), git("status", "--porcelain")]).toEqual([1, ""]);
  });

  it("leaves nothing to push if it is killed before the commit is scanned", () => {
    const { source, dir, git, release, count } = pair();
    const tools = temporaryDir();
    const real = spawnSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();
    // The first call to Git after the one that makes the commit kills the release.
    writeFileSync(
      path.join(tools, "git"),
      `#!/bin/sh
if [ -e "${tools}/made" ]; then kill -9 $PPID; exit 1; fi
case " $* " in *" commit "*|*" commit-tree "*) touch "${tools}/made" ;; esac
exec "${real}" "$@"
`,
      { mode: 0o755 },
    );
    const killed = { PATH: `${tools}${path.delimiter}${process.env.PATH}` };
    expect(release("v0.9.0", dir, killed).status).toBeNull();
    expect(existsSync(path.join(tools, "made"))).toBe(true);
    expect(count()).toBe(0);
    // The files are there, without a commit: the next run says so.
    expect(release().stderr).toContain("cambios sin commit");
    git("rm", "-r", "-q", "-f", ".");
    expect(release().status).toBe(0);
    source.version("0.9.1");
    source.commit();
    spawnSync("rm", [path.join(tools, "made")]);
    expect(release("v0.9.1", dir, killed).status).toBeNull();
    expect(count()).toBe(1);
  });

  it("always uses .env.local, and stops if the terminal has another list", () => {
    const { source, dir, release, count } = pair();
    source.write("docs/a.md", "Un dato real.\n");
    source.commit();
    source.write(".env.local", "ANON_BLOCKLIST=dato real\n");
    const run = (terms?: string) => release("v0.9.0", dir, { ANON_BLOCKLIST: terms });
    expect(run("otra lista").stderr).toContain("no es la de .env.local");
    for (const terms of [undefined, "", "dato real"]) {
      expect(run(terms).stderr).toBe("docs/a.md:1 · BLOCKLIST_MATCH\nNo se hizo ningún commit");
    }
    source.write(".env.local", "OTRA=1\n");
    expect(run("dato real").stderr).toBe("Falta ANON_BLOCKLIST en .env.local");
    expect(count()).toBe(0);
    source.write(".env.local", "ANON_BLOCKLIST=limpia\n");
    expect(run().status).toBe(0);
  });

  it("stops if the public history already has a term", () => {
    const { dir, git, release, count } = pair();
    writeFileSync(path.join(dir, "zqx.txt"), "Acme Ficticia\n");
    git("add", "-A");
    git("commit", "-m", "release v0.7.0");
    git("rm", "zqx.txt");
    git("commit", "--allow-empty", "-m", "release v0.8.0");
    const { status, stderr } = release();
    expect([status, count()]).toEqual([1, 2]);
    expect(stderr).toContain("esto ya estaba en la carpeta pública");
  });

  it("leaves the public folder as it was if the copy fails or is not the same", () => {
    const { source, dir, git, release, count } = pair();
    const tools = temporaryDir();
    writeFileSync(path.join(tools, "tar"), "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    const broken = release("v0.9.0", dir, { PATH: `${tools}${path.delimiter}${process.env.PATH}` });
    expect(broken).toMatchObject({ status: 1, stderr: "No se pudo copiar el árbol" });
    expect([count(), git("status", "--porcelain")]).toEqual([0, ""]);

    // Git replaces this mark when it exports the file.
    source.write(".gitattributes", "marca.txt export-subst\n");
    source.write("marca.txt", "$Format:%H$\n");
    source.commit();
    expect(release()).toMatchObject({ status: 1, stderr: "La copia no es idéntica al último commit" });
    expect([count(), git("status", "--porcelain")]).toEqual([0, ""]);
  });

  type Pair = ReturnType<typeof pair>;
  it.each<[string, (repos: Pair) => ReturnType<Pair["release"]>, string]>([
    ["a wrong version", ({ release }) => release("0.9.0"), "Uso:"],
    ["another version than package.json", ({ release }) => release("v0.9.5"), "package.json"],
    ["no terms", ({ dir, release }) => release("v0.9.0", dir, { ANON_BLOCKLIST: undefined }), "ANON_BLOCKLIST"],
    ["empty terms", ({ dir, release }) => release("v0.9.0", dir, { ANON_BLOCKLIST: " , " }), "BLOCKLIST_MISSING"],
    ["changes without a commit here", ({ source, release }) => (source.write("b.txt", "a"), release()), "Este repo tiene cambios"],
    ["another branch here", ({ source, release }) => (source.git("checkout", "-b", "otra"), release()), "no está en main"],
    [
      "a private repository without its new name",
      ({ source, release }) => (source.git("remote", "set-url", "origin", "git@demo:demo/portfolio.git"), release()),
      "no es portfolio-dev",
    ],
    ["a folder that does not exist", ({ dir, release }) => release("v0.9.0", `${dir}/no`), "no existe"],
    ["a folder without a repository", ({ release }) => release("v0.9.0", temporaryDir()), "raíz de un repo"],
    ["this same repository", ({ source, release }) => release("v0.9.0", source.dir), "fuera de este repo"],
    [
      "the private repository as the target",
      ({ git, release }) => (git("remote", "set-url", "origin", "git@demo:demo/portfolio-dev.git"), release()),
      "no es portfolio,",
    ],
    [
      "a private address only to push",
      ({ git, release }) => (git("remote", "set-url", "--push", "origin", "git@demo:demo/portfolio-dev.git"), release()),
      "no es portfolio,",
    ],
    [
      "another account",
      ({ git, release }) => (git("remote", "set-url", "origin", "git@demo:otra/portfolio.git"), release()),
      "misma cuenta",
    ],
    ["no remote", ({ git, release }) => (git("remote", "remove", "origin"), release()), "no es portfolio,"],
    ["a public email", ({ git, release }) => (git("config", "user.email", "demo@example.com"), release()), "correo"],
    [
      "changes without a commit there",
      ({ dir, release }) => (writeFileSync(path.join(dir, "b.txt"), "a"), release()),
      "pública tiene cambios",
    ],
    ["another branch there", ({ git, release }) => (git("checkout", "-b", "otra"), release()), "pública no está en main"],
    [
      "commits that are not releases",
      ({ git, release }) => (git("commit", "--allow-empty", "-m", "otro"), release()),
      "no son releases",
    ],
    [
      "private commits there",
      ({ source, git, release }) => (git("pull", source.dir, "main"), release()),
      "tiene commits de este repo",
    ],
    [
      "commits outside main there",
      ({ git, release }) => {
        git("commit", "--allow-empty", "-m", "otro");
        git("branch", "-m", "otra");
        git("symbolic-ref", "HEAD", "refs/heads/main");
        return release();
      },
      "commits fuera de main",
    ],
    ["a version already released", ({ release }) => (release(), release()), "ya está publicada"],
    [
      "nothing new",
      ({ source, git, release }) => {
        release();
        source.git("commit", "--allow-empty", "-m", "demo");
        git("commit", "--amend", "-m", "release v0.8.0");
        return release();
      },
      "No hay cambios",
    ],
  ])("stops with %s", (_name, run, message) => {
    const repos = pair();
    const { status, stderr } = run(repos);
    expect(status).toBe(1);
    expect(stderr).toContain(message);
    const releases = repos.git("log", "--all", "--format=%s").match(/^release /gm) ?? [];
    expect(releases).toHaveLength(["ya está publicada", "No hay cambios"].includes(message) ? 1 : 0);
  });
});
