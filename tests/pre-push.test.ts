import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { environment, repository, temporaryDir, type Environment } from "./git-helpers";

const SCRIPT = fileURLToPath(new URL("../scripts/scan-blocklist.mjs", import.meta.url));
const HOOK = fileURLToPath(new URL("../.githooks/pre-push", import.meta.url));

describe.concurrent("pre-push hook", { timeout: 60_000 }, () => {
  /** A clone with the hook on and a remote, both temporary. Pushes are real. */
  function project() {
    const repo = repository();
    const remote = path.join(temporaryDir(), "portfolio-dev.git");
    repo.git("init", "--bare", remote);
    repo.git("remote", "add", "origin", remote);
    repo.write(".gitignore", ".env*\nscripts/\n");
    // The hook runs the script of its own repository: here, one that calls the real one.
    repo.write("scripts/scan-blocklist.mjs", `process.argv[1] = ${JSON.stringify(SCRIPT)};\nawait import(${JSON.stringify(SCRIPT)});\n`);
    repo.write("docs/viejo.md", "Acme Ficticia\n");
    repo.commit("De Acme Ficticia");
    repo.git("rm", "docs/viejo.md");
    repo.commit();
    repo.git("push", "origin", "main"); // Without the hook: the old history is already there.
    repo.git("config", "core.hooksPath", path.dirname(HOOK));
    const push = (env: Environment = {}, ref = "main", ...options: string[]) => {
      const { status, stdout, stderr } = spawnSync("git", ["push", ...options, "origin", ref], {
        cwd: repo.dir,
        env: environment(env),
        encoding: "utf8",
      });
      const output = stdout + stderr;
      expect(output).not.toMatch(/acme|ficticia|zqx/i);
      const arrived = repo.git("ls-remote", "origin", ref.replace(/^:/, "")).slice(0, 40);
      return { status, output, arrived: arrived !== "" && arrived === repo.git("rev-parse", "HEAD") };
    };
    return { ...repo, push, remote };
  }
  const passes = { status: 0, arrived: true };
  const stops = { status: 1, arrived: false };

  it("lets a clean push go although the older history has a term", () => {
    const { write, commit, push } = project();
    write("docs/a.md", "Limpio.\n");
    commit();
    const result = push();
    expect(result).toMatchObject(passes);
    expect(result.output).toContain("requieren tu relectura");
  });

  it("asks to read again only for content/ and docs/", () => {
    const { write, commit, push } = project();
    write("src/a.ts", "// Limpio\n");
    commit();
    const result = push();
    expect(result).toMatchObject(passes);
    expect(result.output).not.toContain("relectura");
  });

  it("stops a term in the files, in a message, in an author and in a path", () => {
    const content = project();
    content.write("src/a.ts", "// zqx\n");
    content.commit();
    expect(content.push()).toMatchObject(stops);

    const message = project();
    message.commit("De Acme Ficticia");
    expect(message.push()).toMatchObject(stops);

    const author = project();
    author.git("config", "user.name", "Acme Ficticia");
    author.commit();
    expect(author.push()).toMatchObject(stops);

    const file = project();
    file.write("content/zqx.md", "Limpio.\n");
    file.commit();
    expect(file.push()).toMatchObject(stops);
  });

  it("stops a term added and removed in the same push", () => {
    const { git, write, commit, push } = project();
    write("docs/a.md", "Acme Ficticia\n");
    commit();
    git("rm", "docs/a.md");
    commit();
    expect(push()).toMatchObject(stops);
  });

  it("stops a term in the files that is not committed yet", () => {
    const { write, commit, push } = project();
    commit();
    write("docs/a.md", "Acme Ficticia\n");
    expect(push()).toMatchObject(stops);
  });

  it("stops the name of a branch or a tag, although its commits are clean", () => {
    const { git, commit, push } = project();
    commit();
    expect(push()).toMatchObject(passes);
    git("branch", "acme-ficticia");
    git("tag", "zqx");
    git("tag", "v1");
    expect(push({}, "acme-ficticia")).toMatchObject(stops);
    expect(push({}, "zqx")).toMatchObject(stops);
    expect(push({}, "v1")).toMatchObject(passes);
  });

  it("never sends private commits to another repository, not even with the old name", () => {
    const { git, commit, push, remote } = project();
    commit();
    // What happens if the public repository takes the name that this clone still points to.
    const other = path.join(path.dirname(remote), "portfolio.git");
    git("init", "--bare", other);
    git("remote", "set-url", "origin", other);
    const result = push();
    expect(result).toMatchObject(stops);
    expect(result.output).toContain("no es portfolio-dev");
    git("branch", "rama");
    git("tag", "v1");
    for (const ref of ["rama", "v1"]) expect(push({}, ref, "--force")).toMatchObject(stops);
    expect(git("ls-remote", "origin")).toBe("");
  });

  it("lets releases go to the public repository", () => {
    const { git, push, remote } = project();
    const other = path.join(path.dirname(remote), "portfolio.git");
    git("init", "--bare", other);
    git("remote", "set-url", "origin", other);
    git("checkout", "--orphan", "publica");
    git("commit", "-m", "release v0.9.0");
    git("branch", "-M", "main");
    expect(push()).toMatchObject(passes);
  });

  it("looks only at the new commits of a new branch, and at a forced push", () => {
    const { git, write, commit, push } = project();
    git("checkout", "-b", "rama");
    write("docs/a.md", "Limpio.\n");
    commit();
    expect(push({}, "rama")).toMatchObject(passes);
    git("commit", "--amend", "-m", "otro");
    expect(push({}, "rama", "--force")).toMatchObject(passes);
    git("commit", "--amend", "-m", "De Acme Ficticia");
    expect(push({}, "rama", "--force")).toMatchObject(stops);
    // Deleting a branch publishes nothing: it does not even need the terms.
    expect(push({ ANON_BLOCKLIST: undefined }, ":rama").status).toBe(0);
  });

  it("always uses .env.local, and stops without terms or if the terminal has others", () => {
    const { write, commit, push } = project();
    const unset = { ANON_BLOCKLIST: undefined };
    write("docs/a.md", "Limpio.\n");
    commit();
    expect(push(unset)).toMatchObject(stops);
    write(".env.local", "OTRA=1\n");
    expect(push()).toMatchObject(stops);
    write(".env.local", "ANON_BLOCKLIST=acme ficticia, limpio\n");
    expect(push(unset)).toMatchObject(stops);
    // A made-up list left in the terminal does not win, and nothing says what the lists have.
    const other = push({ ANON_BLOCKLIST: "inventada" });
    expect(other).toMatchObject(stops);
    expect(other.output).toContain("no es la de .env.local");
    expect(other.output).not.toMatch(/limpio|inventada/);
    const terms = "acme ficticia, zqx";
    write(".env.local", `ANON_BLOCKLIST=${terms}\n`);
    expect(push({ ANON_BLOCKLIST: terms })).toMatchObject(passes);
    commit();
    expect(push(unset)).toMatchObject(passes);
    commit();
    expect(push({ ANON_BLOCKLIST: "" })).toMatchObject(passes);
  });
});
