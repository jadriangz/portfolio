// Prepares a release in the public repository: one commit with a copy of the last commit of
// this one, and nothing of its history (Enmiendas 4 and 5). Never pushes.
//
//   npm run release -- v1.2.3 <folder of the public repository>
//
// The terms come from .env.local or, without that file, from ANON_BLOCKLIST.
import { spawnSync } from "node:child_process";
import { realpathSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanRepository } from "./scan-blocklist.mjs";
import { readTerms, TermsError } from "./terms.mjs";

const PRIVATE = "portfolio-dev";
const PUBLIC = "portfolio";

/** Something to fix before running it again. Its message never quotes a path or a term. */
class Stop extends Error {}
const need = (ok, message) => {
  if (!ok) throw new Stop(message);
};

const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));

function repositoryAt(dir) {
  const run = (args, input) =>
    spawnSync("git", ["-C", dir, ...args], {
      input,
      env: { ...env, GIT_LITERAL_PATHSPECS: "1" },
      maxBuffer: Infinity,
      stdio: ["pipe", "pipe", "ignore"],
    });
  const raw = (args, input) => {
    const { status, stdout } = run(args, input);
    if (status !== 0) throw new Stop(`git ${args[0]} falló`);
    return stdout;
  };
  return {
    raw,
    text: (args, input) => raw(args, input).toString("utf8").trim(),
    works: (args) => run(args).status === 0,
    /** Every address, to read and to write, of every remote. */
    remotes() {
      const names = this.text(["remote"]).split("\n").filter(Boolean);
      return names.flatMap((name) =>
        [[], ["--push"]].flatMap((kind) =>
          this.text(["remote", "get-url", "--all", ...kind, name]).split("\n"),
        ),
      );
    },
  };
}

/** `owner/name` of an address such as `git@host:owner/name.git` or `https://host/owner/name`. */
const nameOf = (url) => /([^/:]+)\/([^/:]+?)(?:\.git)?\/?$/.exec(url)?.slice(1) ?? [];

async function release(version, target) {
  const root = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
  const source = repositoryAt(root);

  need(/^v\d+\.\d+\.\d+$/.test(version ?? "") && target, "Uso: npm run release -- vX.Y.Z <carpeta-pública>");
  const terms = readTerms(path.join(root, ".env.local"));

  need(source.text(["branch", "--show-current"]) === "main", "Este repo no está en main");
  need(source.text(["status", "--porcelain"]) === "", "Este repo tiene cambios sin commit");
  // Until the private repository is renamed, its address is the one of the public one.
  const own = source.remotes().map(nameOf);
  need(own.length > 0 && own.every(([, name]) => name === PRIVATE), `El remoto de este repo no es ${PRIVATE}`);
  const { version: declared } = JSON.parse(source.text(["show", "HEAD:package.json"]));
  need(version === `v${declared}`, "La versión no es la de package.json");

  let dir;
  try {
    dir = realpathSync(target);
  } catch {
    throw new Stop("La carpeta pública no existe");
  }
  const inside = (a, b) => a === b || a.startsWith(b + path.sep);
  need(!inside(dir, root) && !inside(root, dir), "La carpeta pública debe estar fuera de este repo");
  const copy = repositoryAt(dir);
  need(
    copy.works(["rev-parse", "--show-toplevel"]) &&
      realpathSync(copy.text(["rev-parse", "--show-toplevel"])) === dir,
    "La carpeta pública no es la raíz de un repo de git",
  );
  const theirs = copy.remotes().map(nameOf);
  need(
    theirs.length > 0 && theirs.every(([owner, name]) => name === PUBLIC && owner === own[0][0]),
    `El remoto de la carpeta pública no es ${PUBLIC}, de la misma cuenta`,
  );
  need(copy.text(["branch", "--show-current"]) === "main", "La carpeta pública no está en main");
  need(copy.text(["status", "--porcelain"]) === "", "La carpeta pública tiene cambios sin commit");
  const email = copy.text(["config", "user.email"]);
  need(email.endsWith("@users.noreply.github.com"), "El correo de la carpeta pública no es el privado de GitHub");

  const previous = copy.works(["rev-parse", "--verify", "HEAD"]) ? copy.text(["rev-parse", "HEAD"]) : null;
  const commits = () => copy.text(["rev-list", "--all"]).split("\n").filter(Boolean);
  const foreign = () => !commits().some((id) => source.works(["cat-file", "-e", id]));
  need(foreign(), "La carpeta pública tiene commits de este repo");
  need(previous !== null || commits().length === 0, "La carpeta pública tiene commits fuera de main");
  if (previous) {
    const subjects = copy.text(["log", "--format=%s"]).split("\n");
    need(subjects.every((subject) => /^release v\d/.test(subject)), "La carpeta pública tiene commits que no son releases");
    need(!subjects.includes(`release ${version}`), "Esa versión ya está publicada");
  }

  const scan = async (folder, modes, what) => {
    const { findings, binaries } = await scanRepository(folder, terms, modes);
    if (findings.length > 0) throw new Stop(`${findings.join("\n")}\n${what}`);
    return binaries;
  };
  // Both are clean, so this is exactly what the commit will have and what is already public.
  const binaries = await scan(root, { tree: true }, "No se hizo ningún commit");
  await scan(dir, { history: true }, "No se hizo ningún commit: esto ya estaba en la carpeta pública");

  const undo = () => {
    if (previous) copy.raw(["reset", "-q", "--hard", previous]);
    else copy.raw(["rm", "-r", "-q", "-f", "--ignore-unmatch", "."]);
  };
  try {
    const list = (repo, args) => repo.raw(args).toString("utf8").split("\0").filter(Boolean);
    for (const file of list(copy, ["ls-files", "-z"])) rmSync(path.join(dir, file), { force: true });
    const files = source.raw(["ls-tree", "-r", "-z", "--name-only", "--full-tree", "HEAD"]);
    const { status } = spawnSync("tar", ["-x", "-C", dir], {
      input: source.raw(["archive", "--format=tar", "HEAD"]),
      stdio: ["pipe", "ignore", "ignore"],
    });
    need(status === 0, "No se pudo copiar el árbol");
    copy.raw(["add", "-u"]);
    // By name and by force: Git may ignore a file that this repository does have.
    copy.raw(["add", "-f", "--pathspec-from-file=-", "--pathspec-file-nul"], files);
    const tree = copy.text(["write-tree"]);
    need(tree === source.text(["rev-parse", "HEAD^{tree}"]), "La copia no es idéntica al último commit");
    need(!previous || tree !== copy.text(["rev-parse", "HEAD^{tree}"]), "No hay cambios que publicar");
    // The commit exists, with its author and message, but main does not have it until its scan
    // ends well: whatever interrupts this, there is nothing to push.
    const parent = previous ? ["-p", previous] : [];
    const commit = copy.text(["commit-tree", tree, ...parent, "-m", `release ${version}`]);
    await scan(dir, { ranges: [[commit]] }, "No se hizo ningún commit");
    need(!source.works(["cat-file", "-e", commit]), "La carpeta pública tiene commits de este repo");
    // Only if main is still where it was.
    copy.raw(["update-ref", "-m", `release ${version}`, "refs/heads/main", commit, previous ?? "0".repeat(commit.length)]);
  } catch (error) {
    undo();
    throw error;
  }

  if (binaries.length > 0) console.log(`Sin revisar por ser binarios: ${binaries.join(", ")}`);
  console.log(`release ${version}: ${commits().length} commits en el repo público, escaneo limpio`);
  console.log(`Falta publicarlo:\n  git -C ${JSON.stringify(dir)} push origin main`);
}

try {
  await release(...process.argv.slice(2));
} catch (error) {
  const safe = error instanceof Stop || error instanceof TermsError || error?.name === "ContentError";
  console.error(safe ? error.message : "El release no pudo terminar");
  process.exitCode = 1;
}
