// Looks for the terms of ANON_BLOCKLIST in what a repository publishes. Never prints a term,
// nor a path that has one.
//
//   npm run scan:blocklist -- [modes] [folder of another repository]
//
//   --tree            the files as they are now, with their paths. The default.
//   --range <a>..<b>  the commits of a push: what they add, their paths, message and author.
//   --new <b> <name>  the same, for commits that the remote <name> does not have yet.
//   --ref <name>      the name of a branch or tag of a push.
//   --history         everything: --tree, every commit, branches and tags.
//
// Modes add up, and --range, --new and --ref can be repeated.
//   --env-local       takes the terms from the .env.local of the current folder, if it exists.
//
// Without --env-local the terms come only from the environment, and no .env file is opened.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readlinkSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { runnerImport } from "vite";
import { readTerms, TermsError } from "./terms.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

/** The rules of the build themselves, not a copy. Vite resolves their TypeScript imports. */
async function loadRules() {
  // `envDir: false`: Vite must not read the .env files.
  const config = { root, configFile: false, envDir: false, logLevel: "silent" };
  const load = async (file) => (await runnerImport(path.join(root, "src/lib/content", file), config)).module;
  const [{ parseBlocklist, matchesBlocklist, findBlocklistLines }, { readRendered }] =
    await Promise.all([load("blocklist.ts"), load("rendered.ts")]);
  return { parseBlocklist, matchesBlocklist, findBlocklistLines, readRendered };
}

/** Inside a hook, Git sets variables that would point every call to the hook's repository. */
const gitEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));

function git(dir, args, input) {
  const { status, stdout } = spawnSync("git", ["-C", dir, ...args], {
    input,
    env: gitEnv,
    maxBuffer: Infinity,
    // Its messages can quote paths.
    stdio: ["pipe", "pipe", "ignore"],
  });
  if (status !== 0) throw new Error(`git ${args[0]} failed`);
  return stdout;
}

const records = (buffer) => buffer.toString("utf8").split("\0").filter(Boolean);
const isBinary = (data) => data.subarray(0, 8000).includes(0);
const blobId = (data) => createHash("sha1").update(`blob ${data.length}\0`).update(data).digest("hex");
const short = (id) => id.slice(0, 7);

/** Everything reachable from a ref, except the stash, which is never pushed. */
const ALL = ["--exclude=refs/stash", "--all", "HEAD"];

/** The objects that some revisions add: for a range, not those its start already had. */
function readObjects(dir, revisions) {
  const ids = git(dir, ["rev-list", "--objects", "--no-object-names", ...revisions, "--"]);
  if (ids.length === 0) return [];
  const output = git(dir, ["cat-file", "--batch"], ids);
  const objects = [];
  for (let at = 0; at < output.length; ) {
    const end = output.indexOf("\n", at);
    const [id, type, size] = output.toString("utf8", at, end).split(" ");
    const data = output.subarray(end + 1, end + 1 + Number(size));
    objects.push({ id, type, data });
    at = end + 1 + Number(size) + 1;
  }
  return objects;
}

/** Author, committer and message. Hashes and signatures could match a term by chance. */
function commitText(data) {
  const text = data.toString("utf8");
  const split = text.indexOf("\n\n");
  const headers = text.slice(0, split).split("\n");
  return [...headers.filter((line) => /^(author|committer|tagger|tag) /.test(line)), text.slice(split + 2)].join("\n");
}

/**
 * `findings` are safe to print. `binaries` were not reviewed: someone has to look at them.
 * `ranges` holds the arguments of `git rev-list` for each group of commits; `names`, the
 * branches and tags of a push.
 */
export async function scanRepository(dir, rawTerms, { tree = false, history = false, ranges = [], names = [] }) {
  const rules = await loadRules();
  const terms = rules.parseBlocklist(rawTerms);
  const matches = (text) => rules.matchesBlocklist(text, terms);
  const findings = [];
  const binaries = new Set();
  const report = (where, line) =>
    findings.push(`${line === undefined ? where : `${where}:${line}`} · BLOCKLIST_MATCH`);

  function scanData(data, where, name) {
    if (isBinary(data)) binaries.add(where);
    const text = data.toString("utf8");
    const lines = new Set(rules.findBlocklistLines(text, terms));
    if (/\.(md|markdown)$/i.test(name)) {
      // What GitHub or the site show whole, although Markdown marks split it.
      for (const block of rules.readRendered(text.replace(/\r\n?/g, "\n")).texts) {
        const seen = [...lines].some((line) => line >= block.line && line <= block.endLine);
        if (!seen && matches(block.text)) lines.add(block.line);
      }
    }
    for (const line of [...lines].sort((a, b) => a - b)) report(where, line);
  }

  const top = git(dir, ["rev-parse", "--show-toplevel"]).toString("utf8").replace(/\n$/, "");

  // Files as they are now, new ones included, unless Git ignores them.
  const list = ["ls-files", "-z", "--cached", "--others", "--exclude-standard"];
  const files = tree || history ? [...new Set(records(git(top, list)))].sort() : [];
  const current = new Set();
  files.forEach((file, i) => {
    const hidden = matches(file);
    const where = hidden ? `archivo ${i + 1} de ${files.length}` : file;
    if (hidden) report(`${where} (ruta)`);
    const full = path.join(top, file);
    const stat = lstatSync(full, { throwIfNoEntry: false });
    if (!stat || stat.isDirectory()) return; // Deleted but not committed yet, or a submodule.
    const data = stat.isSymbolicLink() ? Buffer.from(readlinkSync(full)) : readFileSync(full);
    current.add(blobId(data));
    scanData(data, where, file);
  });

  const refs = history
    ? records(git(top, ["for-each-ref", "--format=%(refname)%00"])).map((ref) => ref.trim()).filter(Boolean)
    : [];
  refs.forEach((ref, i) => {
    if (matches(ref)) report(`rama o tag ${i + 1} de ${refs.length}`);
  });

  names.forEach((name, i) => {
    if (matches(name)) report(`rama o tag del push, ${i + 1} de ${names.length}`);
  });

  const groups = history && refs.length > 0 ? [ALL, ...ranges] : ranges;
  const found = groups.flatMap((revisions) => readObjects(top, revisions));
  const objects = [...new Map(found.map((object) => [object.id, object])).values()];
  const added = new Set(objects.map(({ id }) => id));
  const commits = objects.filter(({ type }) => type === "commit");
  // Paths in those commits: the first one of each file, and any that has a term.
  const known = new Set(files);
  const pathOf = new Map();
  /** Paths a commit adds or changes. In the whole history every blob is there already. */
  const changes = new Map();
  const changed = (id) => {
    if (!changes.has(id)) {
      const args = ["diff-tree", "-r", "-m", "-z", "--root", "--no-commit-id", "--name-only", "--no-renames", "--diff-filter=d", id];
      changes.set(id, new Set(records(git(top, args))));
    }
    return changes.get(id);
  };
  for (const { id } of commits) {
    for (const entry of records(git(top, ["ls-tree", "-r", "-z", "--full-tree", id]))) {
      const [info, file] = [entry.slice(0, entry.indexOf("\t")), entry.slice(entry.indexOf("\t") + 1)];
      const blob = info.split(" ")[2];
      // A range answers only for what it adds, not for what was already there. A renamed file
      // adds no content, so its new path is looked for in the tree.
      if (!added.has(blob) && !changed(id).has(file)) continue;
      const hidden = matches(file);
      if (hidden && !known.has(file)) report(`commit ${short(id)} (una ruta)`);
      known.add(file);
      if (!pathOf.has(blob)) pathOf.set(blob, { file, label: hidden ? "archivo con la ruta oculta" : file });
    }
  }
  for (const { id, type, data } of objects) {
    if (type === "commit" || type === "tag") {
      const what = type === "commit" ? "commit" : "tag";
      const text = commitText(data);
      if (matches(text)) report(`${what} ${short(id)} (autor o mensaje)`);
    } else if (type === "blob" && !current.has(id)) {
      const { file, label } = pathOf.get(id) ?? { file: "", label: "archivo sin ruta" };
      scanData(data, `commits, ${label}@${short(id)}`, file);
    }
  }
  return { findings, binaries: [...binaries], files: files.length, commits: commits.length };
}

class UsageError extends Error {}

function readArguments(args) {
  // parseArgs takes one value per option: `--new <b> <name>` becomes `--new=<b> <name>`.
  const joined = [];
  for (let i = 0; i < args.length; i++) {
    joined.push(args[i] === "--new" ? `--new=${args[++i] ?? ""} ${args[++i] ?? ""}` : args[i]);
  }
  const options = {
    tree: { type: "boolean" },
    history: { type: "boolean" },
    "env-local": { type: "boolean" },
    range: { type: "string", multiple: true, default: [] },
    new: { type: "string", multiple: true, default: [] },
    ref: { type: "string", multiple: true, default: [] },
  };
  let parsed;
  try {
    parsed = parseArgs({ args: joined, options, allowPositionals: true });
  } catch {
    throw new UsageError("Opciones: --tree, --range <a>..<b>, --new <b> <remoto>, --ref <nombre>, --history [carpeta]");
  }
  const { values, positionals } = parsed;
  const ranges = [
    ...values.range.map((range) => {
      if (!/^[^-\s.][^\s]*\.\.[^\s.]+$/.test(range)) throw new UsageError("--range espera <a>..<b>");
      return [range];
    }),
    ...values.new.map((value) => {
      const [, commit, remote] = /^([^-\s]\S*) (\S+)$/.exec(value) ?? [];
      if (!commit) throw new UsageError("--new espera <commit> <remoto>");
      return [commit, "--not", `--remotes=${remote}`];
    }),
  ];
  const tree = values.tree || (!values.history && ranges.length === 0 && values.ref.length === 0);
  return {
    modes: { tree, history: values.history, ranges, names: values.ref },
    dir: positionals[0] ?? process.cwd(),
    terms: values["env-local"] ? readTerms(path.resolve(".env.local")) : process.env.ANON_BLOCKLIST,
  };
}

// Node resolves links in `import.meta.url`, not in `argv`: compared as they are, a run through
// a link would end well without scanning.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { modes, dir, terms } = readArguments(process.argv.slice(2));
    const { findings, binaries, files, commits } = await scanRepository(dir, terms, modes);
    if (binaries.length > 0) console.log(`Sin revisar por ser binarios: ${binaries.join(", ")}`);
    if (findings.length > 0) {
      console.error(findings.join("\n"));
      process.exitCode = 1;
    } else {
      console.log(`Sin coincidencias: ${files} archivos y ${commits} commits revisados`);
    }
  } catch (error) {
    // The messages of the loader and of git() never quote content; any other one could.
    const safe =
      error instanceof UsageError || error instanceof TermsError || error?.name === "ContentError" || /^git [\w-]+ failed$/.test(error?.message ?? "");
    console.error(safe ? error.message : "El escaneo no pudo terminar");
    process.exitCode = 1;
  }
}
