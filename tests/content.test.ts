import { chmodSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findBlocklistLines, matchesBlocklist, parseBlocklist, SHORT_TERM_MAX } from "@/lib/content/blocklist";
import {
  BODY,
  BODY_EN,
  codes,
  contentWith,
  entry,
  entryError,
  failure,
  fixture,
  load,
  VALID_CAREER,
  VALID_DIAGRAM,
} from "./content-helpers";

describe("valid content", () => {
  it("loads entries, joins translations and leaves ideas out", () => {
    const { projects, validated } = load(fixture("valid"));
    expect(validated.projects).toBe(3);
    expect(projects.map(({ slug }) => slug)).toEqual(["demo-personal", "demo-trabajo"]);

    const [personal, work] = projects;
    expect(personal.enlaces).toEqual({ repo: "https://example.com/repo" });
    expect(personal.body).toContain("## Problema");
    expect(personal.en?.titulo).toBe("Test project");
    expect(personal.en?.body).toContain("## Problem");
    expect(work.revisado).toBe("2026-02-01");
    expect(work.en).toBeUndefined();
  });

  it("picks up a new entry by adding its file", () => {
    const root = contentWith({ "projects/nuevo.md": entry() });
    expect(load(root).projects.map(({ slug }) => slug)).toContain("nuevo");
  });

  it("accepts Windows line endings", () => {
    const root = contentWith({ "projects/nuevo.md": entry().replaceAll("\n", "\r\n") });
    expect(load(root).validated.projects).toBe(4);
  });

  it("accepts a file that starts with a BOM", () => {
    const root = contentWith({ "projects/nuevo.md": `\uFEFF${entry()}` });
    expect(load(root).validated.projects).toBe(4);
  });

  it("accepts a review date of today, quoted or not", () => {
    for (const revisado of ["2026-06-15", '"2026-06-15"']) {
      const text = entry({ visibilidad: "anonimizado", revisado });
      const { projects } = load(contentWith({ "projects/nuevo.md": text }));
      expect(projects.find(({ slug }) => slug === "nuevo")?.revisado).toBe("2026-06-15");
    }
  });
});

describe("the 5 failure conditions of ADR-3", () => {
  it.each([
    ["private-entry", "content/projects/demo.md:5 · PRIVATE_ENTRY · visibilidad"],
    ["invalid-visibility", "content/projects/demo.md:2 · INVALID_VISIBILITY · visibilidad"],
    ["missing-review-date", "content/projects/demo.md:2 · INVALID_REVIEW_DATE · revisado"],
    ["blocklist-match", "content/projects/demo.md:11 · BLOCKLIST_MATCH"],
    ["translation-key", "content/projects/demo.en.md:3 · TRANSLATION_KEY"],
  ])("%s reports exactly its code", (name, message) => {
    expect(failure(() => load(fixture(name))).message).toBe(message);
  });

  it("still scans a private entry with the blocklist", () => {
    const error = entryError(entry({ visibilidad: "privado", rol: "ACME  Ficticia", tier: "9" }));
    expect(codes(error).sort()).toEqual(["BLOCKLIST_MATCH", "PRIVATE_ENTRY"]);
  });

  it.each(["2026-02-30", "2026-06-16", "2026-6-1", "pronto", ""])(
    "rejects the review date %j",
    (revisado) => {
      const error = entryError(entry({ visibilidad: "anonimizado", revisado }));
      expect(codes(error)).toEqual(["INVALID_REVIEW_DATE"]);
    },
  );

  it("reports the issues of every file together", () => {
    const root = contentWith({
      "projects/nuevo.md": entry({ visibilidad: "secreto", tier: "9", fin: "2025-01" }),
      "projects/otro.en.md": `---\ntitulo: Other\n---\n${BODY_EN}`,
    });
    expect(codes(failure(() => load(root))).sort()).toEqual([
      "INVALID_FIELD",
      "INVALID_FIELD",
      "INVALID_VISIBILITY",
      "ORPHAN_TRANSLATION",
    ]);
  });
});

describe("schema", () => {
  it.each([
    ["slug", { slug: "otro" }, "nuevo.md:2 · INVALID_FIELD · slug"],
    ["end before start", { fin: "2025-12" }, "nuevo.md:8 · INVALID_FIELD · fin"],
    ["finished without end", { estado: "terminado" }, "nuevo.md:8 · INVALID_FIELD · fin"],
    ["missing end", { fin: null }, "nuevo.md:2 · INVALID_FIELD · fin"],
    ["month", { inicio: "2026-13" }, "nuevo.md:7 · INVALID_FIELD · inicio"],
    ["tier", { tier: "1.5" }, "nuevo.md:9 · INVALID_FIELD · tier"],
    ["stack item", { stack: "[a, 2]" }, "nuevo.md:12 · INVALID_FIELD · stack[1]"],
    ["http link", { enlaces: "{ repo: http://a.test }" }, "nuevo.md:14 · INVALID_FIELD · enlaces.repo"],
    ["unknown link", { enlaces: "{ blog: }" }, "nuevo.md:14 · INVALID_FIELD · enlaces"],
    ["long summary", { resumen: "a".repeat(161) }, "nuevo.md:14 · INVALID_FIELD · resumen"],
    ["unknown key", { extra: "1" }, "nuevo.md:14 · INVALID_FIELD"],
  ])("rejects: %s", (_name, fields, message) => {
    expect(entryError(entry(fields)).message).toBe(`content/projects/${message}`);
  });
});

describe("frontmatter", () => {
  it("never runs a frontmatter written as code", () => {
    const flag = "__frontmatterRan";
    const error = entryError(`---js\n{ a: (globalThis.${flag} = true) }\n---\n${BODY}`);
    expect(error.message).toBe("content/projects/nuevo.md:1 · INVALID_YAML");
    expect(flag in globalThis).toBe(false);
  });

  it.each([
    ["no block", BODY, 1],
    ["unclosed block", "---\ntitulo: a\n", 1],
    ["inexact close", `---\ntitulo: a\n---x\n---\n${BODY}`, 3],
    ["duplicate key", entry().replace("titulo: Nuevo", "slug: nuevo"), 3],
  ])("rejects: %s", (_name, text, line) => {
    expect(entryError(text).message).toBe(`content/projects/nuevo.md:${line} · INVALID_YAML`);
  });

  it("reports a circular alias along with the other errors", () => {
    const root = contentWith({
      "projects/nuevo.md": entry({ enlaces: "&zqxsecreto { repo: *zqxsecreto }" }),
      "projects/otro.md": entry({ slug: "otro", tier: "9" }),
    });
    expect(failure(() => load(root)).message.split("\n")).toEqual([
      "content/projects/nuevo.md:14 · INVALID_YAML",
      "content/projects/otro.md:9 · INVALID_FIELD · tier",
    ]);
  });

  it("rejects anchors and aliases that are not circular, also in translations", () => {
    expect(entryError(entry({ rol: "&zqxsecreto Desarrollo" })).message).toBe(
      "content/projects/nuevo.md:11 · INVALID_YAML",
    );
    const text = `---\ntitulo: &zqxsecreto Work\nresumen: *zqxsecreto\n---\n${BODY_EN}`;
    const root = contentWith({ "projects/demo-trabajo.en.md": text });
    expect(failure(() => load(root)).message).toBe(
      "content/projects/demo-trabajo.en.md:2 · INVALID_YAML",
    );
  });

  it("accepts `&` and `*` as plain text", () => {
    const text = entry({ rol: "I&D y 2 * 3", titulo: '"&a y *b"' }, `${BODY}\n*a* &b\n`);
    expect(load(contentWith({ "projects/nuevo.md": text })).validated.projects).toBe(4);
  });

  it("fails every time for the same broken file", () => {
    const root = contentWith({ "projects/nuevo.md": entry({ stack: "[a" }) });
    for (let i = 0; i < 2; i++) {
      expect(codes(failure(() => load(root)))).toEqual(["INVALID_YAML"]);
    }
  });
});

describe("body", () => {
  const sections = BODY.split(/(?=^## )/m);

  it("ignores headings inside code blocks", () => {
    const body = `${BODY}\n~~~md\n## Ejemplo\n\`\`\`\n## Otro\n~~~\n`;
    expect(load(contentWith({ "projects/nuevo.md": entry({}, body) })).validated.projects).toBe(4);
  });

  // The body starts at line 15 of the file.
  it.each([
    ["5 sections", sections.slice(0, 5).join(""), 31],
    ["7 sections", `${BODY}\n## Otra\n\nTexto.\n`, 39],
    ["an empty section", BODY.replace("## Enfoque\n\nTexto.", "## Enfoque\n"), 19],
    ["text before the first section", `Intro.\n\n${BODY}`, 15],
    ["an empty body", "", 15],
  ])("rejects %s", (_name, body, line) => {
    expect(entryError(entry({}, body)).message).toBe(
      `content/projects/nuevo.md:${line} · INVALID_BODY · cuerpo`,
    );
  });

  const bodyLines = (text: string, file = "nuevo.md") =>
    failure(() =>
      load(contentWith({ "projects/nuevo.md": entry(), [`projects/${file}`]: text })),
    )
      .message.split("\n")
      .map((line) => line.replace(`content/projects/${file}:`, ""));

  it.each([
    ["swapped sections", BODY.replace("Enfoque", "X").replace("Solución", "Enfoque").replace("X", "Solución"), [19, 23]],
    ["an unknown title", BODY.replace("Resultados", "Métricas"), [31]],
    ["a title in the other language", BODY.replace("Problema", "Problem"), [15]],
    ["a title with more words", BODY.replace("Enfoque", "Enfoque general"), [19]],
  ])("rejects %s", (_name, body, lines) => {
    expect(bodyLines(entry({}, body))).toEqual(
      lines.map((line) => `${line} · INVALID_BODY · cuerpo`),
    );
  });

  it("admits the notes of the template in parentheses", () => {
    const body = BODY.replace("Enfoque", "Enfoque (decisiones clave y por qué)");
    expect(load(contentWith({ "projects/nuevo.md": entry({}, body) })).validated.projects).toBe(4);
  });

  it("expects the English titles in a translation", () => {
    const translation = (body: string) => `---\ntitulo: New\n---\n${body}`;
    const files = { "projects/nuevo.md": entry(), "projects/nuevo.en.md": translation(BODY_EN) };
    expect(load(contentWith(files)).validated.projects).toBe(4);
    expect(bodyLines(translation(BODY), "nuevo.en.md")).toHaveLength(6);
  });

  it("applies to translations too", () => {
    const text = "---\ntitulo: Work\n---\nText.\n\n## Only section\n\nText.\n";
    const error = failure(() => load(contentWith({ "projects/demo-trabajo.en.md": text })));
    // Line 4: text before the first section. Line 6: last heading found, with 5 missing.
    expect(error.message.split("\n")).toEqual([
      "content/projects/demo-trabajo.en.md:4 · INVALID_BODY · cuerpo",
      "content/projects/demo-trabajo.en.md:6 · INVALID_BODY · cuerpo",
    ]);
  });
});

describe("files", () => {
  it.each(["notas.txt", "Mayuscula.md", "demo-personal.fr.md", "carpeta/nuevo.md"])(
    "does not admit projects/%s",
    (name) => {
      const error = failure(() => load(contentWith({ [`projects/${name}`]: entry() })));
      expect(codes(error)).toEqual(["UNEXPECTED_FILE"]);
    },
  );

  it("does not admit other files in the content root", () => {
    const error = failure(() => load(contentWith({ "borrador.md": "x" })));
    expect(error.message).toBe("content/borrador.md · UNEXPECTED_FILE");
  });

  it("admits the notice of the license, and scans it", () => {
    expect(() => load(contentWith({ LICENSE: "Aviso.\n" }))).not.toThrow();
    const error = failure(() => load(contentWith({ LICENSE: "Aviso.\nDe Acme Ficticia.\n" })));
    expect(error.message).toBe("content/LICENSE:2 · BLOCKLIST_MATCH");
    const folder = failure(() => load(contentWith({ "LICENSE/nota.txt": "x" })));
    expect(folder.message).toBe("content/LICENSE · UNEXPECTED_FILE");
  });
});

describe("blocklist", () => {
  it.each([undefined, "", " , "])("fails if ANON_BLOCKLIST is %j", (raw) => {
    expect(failure(() => parseBlocklist(raw)).message).toBe("ANON_BLOCKLIST · BLOCKLIST_MISSING");
  });

  it("trims terms and drops empty ones", () => {
    expect(parseBlocklist(" Ácme , ,Otra  Marca,")).toEqual(["acme", "otra marca"]);
  });

  it("matches substrings without case or accents, also across a line wrap", () => {
    const text = "uno\nSuperÁCMES y acme\nla otra\nmarca";
    expect(findBlocklistLines(text, ["acme", "Otra Marca"])).toEqual([2, 3]);
  });

  it.each(["acme-compras", "acme compras", "ACME__Compras", "acme%20compras"])(
    "the term %j matches every way of separating its words",
    (term) => {
      const text = [
        "acme compras",
        "acme_compras",
        "acme-compras",
        "acme%20compras",
        "acme  -  compras",
        "acmecompras",
        "acme y compras",
      ].join("\n");
      expect(findBlocklistLines(text, parseBlocklist(term))).toEqual([1, 2, 3, 4, 5]);
    },
  );

  it.each([
    ["soft hyphen", "\u00AD"],
    ["ZWSP", "\u200B"],
    ["ZWJ", "\u200D"],
    ["BOM", "\uFEFF"],
  ])("ignores an invisible %s in the text and in the term", (_name, char) => {
    expect(findBlocklistLines(`ac${char}me`, ["acme"])).toEqual([1]);
    expect(findBlocklistLines("acme", parseBlocklist(`ac${char}me`))).toEqual([1]);
    expect(failure(() => parseBlocklist(char)).message).toContain("BLOCKLIST_MISSING");
  });

  it("finds a kebab-case slug from a term with spaces", () => {
    const root = contentWith({ "projects/acme-ficticia.md": entry({ slug: "acme-ficticia" }) });
    expect(failure(() => load(root)).message.split("\n")).toEqual([
      "content/projects/ archivo 1 de 5 · BLOCKLIST_MATCH",
      "content/projects/ archivo 1 de 5:2 · BLOCKLIST_MATCH",
    ]);
  });

  it("scans the frontmatter values after YAML resolves their escapes", () => {
    const text = entry({ rol: '"\\u0041cme Ficticia"', stack: '[a, "Acme\\x20Ficticia"]' });
    expect(entryError(text).message.split("\n")).toEqual([
      "content/projects/nuevo.md:11 · BLOCKLIST_MATCH",
      "content/projects/nuevo.md:12 · BLOCKLIST_MATCH",
    ]);
  });

  it("does not report the same match twice for a value of several lines", () => {
    const error = entryError(entry({ rol: ">-\n  Uno\n  Acme Ficticia" }));
    expect(error.message).toBe("content/projects/nuevo.md:13 · BLOCKLIST_MATCH");
  });

  it("scans the YAML files", () => {
    const root = contentWith({
      "diagrams/demo-trabajo.yaml": `# ok\n# Acme Ficticia\n${VALID_DIAGRAM}`,
      "trayectoria.yaml": `# Acme Ficticia\n${VALID_CAREER}`,
    });
    expect(failure(() => load(root)).message.split("\n")).toEqual([
      "content/trayectoria.yaml:1 · BLOCKLIST_MATCH",
      "content/diagrams/demo-trabajo.yaml:2 · BLOCKLIST_MATCH",
    ]);
  });

  it("replaces a blocked file name with its position", () => {
    const root = contentWith({
      "projects/acme.md": entry({ slug: "acme", tier: "9" }),
      "diagrams/acme.yaml": VALID_DIAGRAM,
      "assets/acme/logo.png": "",
      "assets/demo-trabajo/a.png": "",
      "assets/demo-trabajo/sub/acme-2.png": "",
      "acme.txt": "",
    });
    const { message } = failure(() => load(root, { blocklist: ["acme"] }));
    expect(message.toLowerCase()).not.toContain("acme");
    expect(message.split("\n")).toEqual([
      "content/ archivo 1 de 6 · UNEXPECTED_FILE",
      "content/ archivo 1 de 6 · BLOCKLIST_MATCH",
      "content/projects/ archivo 1 de 5 · BLOCKLIST_MATCH",
      "content/projects/ archivo 1 de 5:2 · BLOCKLIST_MATCH",
      "content/projects/ archivo 1 de 5:9 · INVALID_FIELD · tier",
      "content/diagrams/ archivo 1 de 2 · BLOCKLIST_MATCH",
      "content/assets/ archivo 1 de 2 · BLOCKLIST_MATCH",
      "content/assets/demo-trabajo/ archivo 3 de 3 · BLOCKLIST_MATCH",
    ]);
  });
});

describe("short blocklist terms", () => {
  const matches = (text: string, term: string) => {
    const blocklist = parseBlocklist(term);
    const found = matchesBlocklist(text, blocklist);
    // Both functions must agree: one scans names, the other scans text.
    expect(findBlocklistLines(text, blocklist)).toEqual(found ? [1] : []);
    return found;
  };

  it("are the ones up to 3 characters", () => {
    expect(SHORT_TERM_MAX).toBe(3);
  });

  it.each(["zqxar", "arzqx", "arzqxar", "zqx2", "2zqx", "ñzqx", "zqxé", "𝒜zqx", "zqx𝒜"])(
    "do not match inside a longer word: %s",
    (text) => {
      expect(matches(text, "zqx")).toBe(false);
    },
  );

  it.each([
    "zqx",
    "ZQX",
    "el zqx aquí",
    "zqx al inicio",
    "al final zqx",
    "mi-zqx-demo",
    "mi_zqx_demo",
    "mi%20zqx%20demo",
    "(zqx)",
    "zqx.png",
    "zqxar y zqx",
  ])("match as a whole word: %s", (text) => {
    expect(matches(text, "zqx")).toBe(true);
  });

  it("are measured after normalizing", () => {
    expect(matches("zqxar", " Z\u00ADQ\u0301X- ")).toBe(false);
    expect(matches("mi zqx", " Z\u00ADQ\u0301X- ")).toBe(true);
  });

  it("leave terms of 4 or more as substrings", () => {
    expect(matches("superdemos", "demo")).toBe(true);
  });

  it("follow the same rule in text, YAML values and file names", () => {
    const blocklist = parseBlocklist("zqx");
    const inside = contentWith({
      "projects/zqxar.md": entry({ slug: "zqxar", rol: '"\\x7Aqxar"' }),
      "diagrams/zqxar.yaml": VALID_DIAGRAM.replace("Portal demo", "Zqxar"),
      "assets/zqxar/arzqx.png": "",
    });
    expect(load(inside, { blocklist }).validated).toEqual({ projects: 4, diagrams: 2 });

    const alone = contentWith({
      // In the raw text `\\n` puts an "n" next to the term: only the parsed value shows it.
      "projects/nuevo.md": entry({ rol: '"Uno\\nzqx"' }, `${BODY}\nUn zqx.\n`),
      "diagrams/demo-trabajo.yaml": VALID_DIAGRAM.replace("Portal demo", "\\x7Aqx"),
      "assets/demo-trabajo/mi-zqx.png": "",
    });
    expect(failure(() => load(alone, { blocklist })).message.split("\n")).toEqual([
      "content/projects/nuevo.md:39 · BLOCKLIST_MATCH",
      "content/projects/nuevo.md:11 · BLOCKLIST_MATCH",
      "content/diagrams/demo-trabajo.yaml:7 · BLOCKLIST_MATCH",
      "content/assets/demo-trabajo/ archivo 1 de 1 · BLOCKLIST_MATCH",
    ]);
  });
});

describe("unreadable files", () => {
  it("requires the projects folder", () => {
    const root = contentWith({});
    rmSync(path.join(root, "projects"), { recursive: true });
    rmSync(path.join(root, "diagrams"), { recursive: true });
    expect(failure(() => load(root)).message).toBe("content/projects/ · UNREADABLE_FILE");
  });

  it("treats the other folders and the career file as optional", () => {
    const root = contentWith({});
    // The work entry goes too: it needs an employer from the career file.
    for (const name of ["trayectoria.yaml", "diagrams", "projects/demo-trabajo.md"]) {
      rmSync(path.join(root, name), { recursive: true });
    }
    expect(load(root)).toMatchObject({ career: [], validated: { projects: 2, diagrams: 0 } });
  });

  it("reports a career file that cannot be read", () => {
    const root = contentWith({});
    rmSync(path.join(root, "trayectoria.yaml"));
    mkdirSync(path.join(root, "trayectoria.yaml"));
    expect(failure(() => load(root)).message).toBe("content/trayectoria.yaml · UNREADABLE_FILE");
  });

  // root can read any file, whatever its permissions.
  it.skipIf(process.getuid?.() === 0)("never shows the path of a blocked name", () => {
    const root = contentWith({ "projects/acme-ficticia.md": entry() });
    chmodSync(path.join(root, "projects/acme-ficticia.md"), 0);
    expect(failure(() => load(root)).message.split("\n")).toEqual([
      "content/projects/ archivo 1 de 5 · BLOCKLIST_MATCH",
      "content/projects/ archivo 1 de 5 · UNREADABLE_FILE",
    ]);
  });
});

describe("assets", () => {
  it("admits images, also in subfolders", () => {
    const names = ["a.png", "b.jpg", "c.jpeg", "d.webp", "sub/e.avif"];
    const root = contentWith(
      Object.fromEntries(names.map((name) => [`assets/demo-trabajo/${name}`, ""])),
    );
    expect(load(root).validated.projects).toBe(3);
  });

  it.each(["nota.md", "datos.xlsx", "logo.svg", "doc.pdf", "foto.PNG", "png", ".gitkeep"])(
    "does not admit %s",
    (name) => {
      const root = contentWith({ [`assets/demo-trabajo/${name}`]: "" });
      expect(failure(() => load(root)).message).toBe(
        "content/assets/demo-trabajo/ archivo 1 de 1 · ASSET_TYPE_NOT_ALLOWED",
      );
    },
  );

  it("does not admit loose documents or links", () => {
    const root = contentWith({ "assets/demo-trabajo/a.png": "", "assets/nota.md": "" });
    symlinkSync("a.png", path.join(root, "assets/demo-trabajo/b.png"));
    expect(failure(() => load(root)).message.split("\n")).toEqual([
      "content/assets/demo-trabajo/ archivo 2 de 2 · ASSET_TYPE_NOT_ALLOWED",
      "content/assets/ archivo 2 de 2 · ASSET_TYPE_NOT_ALLOWED",
    ]);
  });
});

describe("messages never repeat the value that caused them", () => {
  const SECRET = "zqxsecreto";
  const at = (issue: string) => `content/projects/nuevo.md:${issue}`;

  it.each([
    ["visibility", entry({ visibilidad: SECRET }), ["5 · INVALID_VISIBILITY · visibilidad"]],
    ["slug", entry({ slug: SECRET }), ["2 · INVALID_FIELD · slug"]],
    ["enum", entry({ tipo: SECRET }), ["4 · INVALID_FIELD · tipo"]],
    [
      "date",
      entry({ visibilidad: "anonimizado", revisado: SECRET }),
      ["14 · INVALID_REVIEW_DATE · revisado"],
    ],
    [
      "link",
      entry({ enlaces: `{ repo: "http://${SECRET}.test" }` }),
      ["14 · INVALID_FIELD · enlaces.repo"],
    ],
    ["unknown key", entry({ [SECRET]: "1" }), ["14 · INVALID_FIELD"]],
    ["unknown nested key", entry({ enlaces: `{ ${SECRET}: a }` }), ["14 · INVALID_FIELD · enlaces"]],
    // The list is left open on line 12; the parser notices on the next one.
    ["broken YAML", entry({ stack: `[${SECRET}` }), ["13 · INVALID_YAML"]],
    ["duplicate key", entry({ [SECRET]: `1\n${SECRET}: 2` }), ["15 · INVALID_YAML"]],
    // Text before the first section, and no sections.
    ["body", entry({}, `${SECRET}\n`), ["15 · INVALID_BODY · cuerpo", "15 · INVALID_BODY · cuerpo"]],
    ["blocklist", entry({ rol: "Acme Ficticia" }), ["11 · BLOCKLIST_MATCH"]],
    ["escaped blocklist", entry({ rol: '"\\x41cme Ficticia"' }), ["11 · BLOCKLIST_MATCH"]],
  ])("%s", (_name, text, expected) => {
    const error = entryError(text);
    expect(error.message.split("\n")).toEqual(expected.map(at));
    // The stack and the own properties are also printed by Next.js and Node.
    const printed = `${error.stack}${JSON.stringify(error)}${String(error.cause)}`.toLowerCase();
    expect(printed).not.toContain(SECRET);
    expect(printed).not.toContain("acme");
  });

  it("translation key", () => {
    const text = `---\ntitulo: Work\n${SECRET}: 1\n---\n${BODY_EN}`;
    const error = failure(() => load(contentWith({ "projects/demo-trabajo.en.md": text })));
    expect(error.message).toBe("content/projects/demo-trabajo.en.md:3 · TRANSLATION_KEY");
  });
});
