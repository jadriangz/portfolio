import { spawnSync } from "node:child_process";
import { symlinkSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { environment, repository, temporaryDir, type Environment } from "./git-helpers";

const SCRIPT = fileURLToPath(new URL("../scripts/scan-blocklist.mjs", import.meta.url));

function scan(dir: string, env: Environment = {}, modes = ["--history"]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...modes, dir], {
    env: environment(env),
    encoding: "utf8",
  });
  const output = stdout + stderr;
  // Whatever happens, no term is ever printed.
  expect(output).not.toMatch(/acme|ficticia|zqx/i);
  return { status, output, lines: stderr.trim().split("\n") };
}

describe.concurrent("scan of the blocklist", { timeout: 30_000 }, () => {
  it("passes a clean repository, also a short term inside a word", () => {
    const { dir } = repository();
    expect(scan(dir)).toMatchObject({
      status: 0,
      output: "Sin coincidencias: 1 archivos y 1 commits revisados\n",
    });
  });

  it.each([undefined, "", " , "])("fails without terms (%j)", (terms) => {
    const { dir } = repository();
    expect(scan(dir, { ANON_BLOCKLIST: terms })).toMatchObject({
      status: 1,
      lines: ["ANON_BLOCKLIST · BLOCKLIST_MISSING"],
    });
  });

  it("fails outside a repository", () => {
    const dir = temporaryDir();
    expect(scan(dir)).toMatchObject({ status: 1, lines: ["git rev-parse failed"] });
  });

  it("finds terms in files, committed or not, with the rules of the build", () => {
    const { dir, write, commit } = repository();
    write("b.txt", "Uno\nDe ACMÉ_Ficticia\n");
    commit();
    write("nuevo.txt", "Un zqx.\n");
    write("c.md", "Texto.\n\nDe **Acme** Ficticia.\n");
    expect(scan(dir)).toMatchObject({
      status: 1,
      lines: ["b.txt:2 · BLOCKLIST_MATCH", "c.md:3 · BLOCKLIST_MATCH", "nuevo.txt:1 · BLOCKLIST_MATCH"],
    });
  });

  it("leaves out what Git ignores", () => {
    const { dir, write } = repository();
    write(".gitignore", "privado.txt\n");
    write("privado.txt", "Acme Ficticia\n");
    expect(scan(dir).status).toBe(0);
  });

  it("finds a file deleted long ago, and one that only another branch has", () => {
    const { dir, git, write, commit } = repository();
    write("viejo.txt", "Acme Ficticia\n");
    commit();
    git("rm", "viejo.txt");
    commit();
    git("checkout", "-b", "otra");
    write("rama.md", "**Acme** Ficticia\n");
    commit();
    git("checkout", "main");
    const { status, lines } = scan(dir);
    expect(status).toBe(1);
    expect(lines.sort()).toEqual([
      expect.stringMatching(/^commits, rama\.md@[0-9a-f]{7}:1 · BLOCKLIST_MATCH$/),
      expect.stringMatching(/^commits, viejo\.txt@[0-9a-f]{7}:1 · BLOCKLIST_MATCH$/),
    ]);
  });

  it("finds terms in the message, the author and the email of a commit", () => {
    const { dir, git, commit } = repository();
    const ids = [commit("De Acme Ficticia")];
    git("config", "user.name", "Acme Ficticia");
    ids.push(commit());
    git("config", "user.name", "Demo");
    git("config", "user.email", "demo@zqx.example");
    ids.push(commit());
    const { status, lines } = scan(dir);
    expect(status).toBe(1);
    expect(lines.sort()).toEqual(
      ids.map((id) => `commit ${id.slice(0, 7)} (autor o mensaje) · BLOCKLIST_MATCH`).sort(),
    );
  });

  it("finds terms in paths, now and in the history, without printing them", () => {
    const { dir, git, write, commit } = repository();
    write("viejo/acme-ficticia.txt", "Texto viejo\n");
    const old = commit();
    git("rm", "-r", "viejo");
    write("zqx.txt", "Texto\n");
    commit();
    expect(scan(dir)).toMatchObject({
      status: 1,
      lines: [
        "archivo 2 de 2 (ruta) · BLOCKLIST_MATCH",
        `commit ${old.slice(0, 7)} (una ruta) · BLOCKLIST_MATCH`,
      ],
    });
  });

  it("finds terms in branches and tags, and in the message of a tag", () => {
    const { dir, git } = repository();
    git("branch", "acme-ficticia");
    git("tag", "-a", "v1", "-m", "De Acme Ficticia");
    const { status, lines } = scan(dir);
    expect(status).toBe(1);
    expect(lines).toEqual([
      "rama o tag 1 de 3 · BLOCKLIST_MATCH",
      expect.stringMatching(/^tag [0-9a-f]{7} \(autor o mensaje\) · BLOCKLIST_MATCH$/),
    ]);
  });

  it("reads the target of a link, and names the binary files it cannot review", () => {
    const { dir, write } = repository();
    symlinkSync("acme-ficticia", path.join(dir, "enlace"));
    write("foto.png", Buffer.from([0x89, 0, 1, 2]));
    const { status, output } = scan(dir);
    expect(status).toBe(1);
    expect(output).toContain("Sin revisar por ser binarios: foto.png\n");
    expect(output).toContain("enlace:1 · BLOCKLIST_MATCH\n");
  });
});

describe.concurrent("modes of the scan", { timeout: 30_000 }, () => {
  /** A term that only the older history has, and a clean commit after it. */
  function withOldTerm() {
    const repo = repository();
    repo.write("docs/a.md", "Acme Ficticia\n");
    repo.write("docs/zqx.md", "Otro\n");
    repo.commit("De Acme Ficticia");
    repo.git("rm", "-r", "docs");
    const base = repo.commit();
    repo.write("b.txt", "Limpio\n");
    return { ...repo, base, head: repo.commit() };
  }

  it("--tree, the default, looks only at the files as they are now", () => {
    const { dir, write } = withOldTerm();
    expect(scan(dir, {}, ["--tree"])).toMatchObject({
      status: 0,
      output: "Sin coincidencias: 2 archivos y 0 commits revisados\n",
    });
    write("nuevo.txt", "Un zqx.\n");
    expect(scan(dir, {}, [])).toMatchObject({ status: 1, lines: ["nuevo.txt:1 · BLOCKLIST_MATCH"] });
  });

  it("--range looks only at what its commits add", () => {
    const { dir, base, head, write, commit } = withOldTerm();
    expect(scan(dir, {}, ["--range", `${base}..${head}`])).toMatchObject({
      status: 0,
      output: "Sin coincidencias: 0 archivos y 1 commits revisados\n",
    });
    write("c.txt", "Un zqx.\n");
    const id = commit("De Acme Ficticia").slice(0, 7);
    expect(scan(dir, {}, ["--range", `${head}..HEAD`])).toMatchObject({
      status: 1,
      lines: [
        `commit ${id} (autor o mensaje) · BLOCKLIST_MATCH`,
        expect.stringMatching(/^commits, c\.txt@[0-9a-f]{7}:1 · BLOCKLIST_MATCH$/),
      ],
    });
  });

  it("--range finds the new path of a file whose content was already there", () => {
    const { dir, git, head, commit } = withOldTerm();
    git("mv", "b.txt", "acme-ficticia.txt");
    const id = commit().slice(0, 7);
    expect(scan(dir, {}, ["--range", `${head}..HEAD`])).toMatchObject({
      status: 1,
      lines: [`commit ${id} (una ruta) · BLOCKLIST_MATCH`],
    });
  });

  it("--range does not repeat a path that was already there", () => {
    const { dir, write, commit } = repository();
    write("zqx.txt", "Uno\n");
    const base = commit();
    write("b.txt", "Dos\n");
    commit();
    expect(scan(dir, {}, ["--range", `${base}..HEAD`]).status).toBe(0);
  });

  it("--new looks at what a remote does not have", () => {
    const { dir, git, base } = withOldTerm();
    git("update-ref", "refs/remotes/origin/main", base);
    expect(scan(dir, {}, ["--new", "HEAD", "origin"])).toMatchObject({ status: 0 });
    expect(scan(dir, {}, ["--new", "HEAD", "otro"]).status).toBe(1);
  });

  it("--ref looks at the names of a push", () => {
    const { dir } = repository();
    const refs = ["--ref", "refs/heads/limpia", "--ref", "refs/tags/acme-ficticia"];
    expect(scan(dir, {}, refs)).toMatchObject({
      status: 1,
      lines: ["rama o tag del push, 2 de 2 · BLOCKLIST_MATCH"],
    });
    expect(scan(dir, {}, refs.slice(0, 2)).status).toBe(0);
  });

  it("scans too when it runs through a link", () => {
    const { dir, write } = repository();
    write("b.txt", "Un zqx.\n");
    const link = path.join(temporaryDir(), "enlace");
    symlinkSync(path.dirname(SCRIPT), link);
    const { status, stderr } = spawnSync(process.execPath, [path.join(link, "scan-blocklist.mjs"), dir], {
      env: environment({}),
      encoding: "utf8",
    });
    expect([status, stderr]).toEqual([1, "b.txt:1 · BLOCKLIST_MATCH\n"]);
  });

  it("--history looks at everything", () => {
    expect(scan(withOldTerm().dir, {}, ["--history"])).toMatchObject({ status: 1 });
  });

  it.each([["--range"], ["--range", "HEAD"], ["--range", "--all..HEAD"], ["--new", "HEAD"], ["--otra"]])(
    "rejects %s %s",
    (...modes) => {
      const { dir } = repository();
      const { status, output } = scan(dir, {}, modes.filter(Boolean));
      expect(status).toBe(1);
      expect(output).not.toContain("Sin coincidencias");
    },
  );

  it("fails if a commit does not exist, instead of passing", () => {
    const { dir } = repository();
    expect(scan(dir, {}, ["--range", `${"1".repeat(40)}..HEAD`])).toMatchObject({
      status: 1,
      lines: ["git rev-list failed"],
    });
  });
});
