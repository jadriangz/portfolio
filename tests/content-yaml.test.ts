import { mkdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  contentWith,
  entry,
  entryError,
  failure,
  fixture,
  load,
  VALID_CAREER,
  VALID_DIAGRAM,
} from "./content-helpers";

/** Replaces text that must appear exactly once, so a test cannot pass without its change. */
function edit(text: string, from: string, to: string): string {
  if (text.split(from).length !== 2) throw new Error(`Expected exactly one: ${from}`);
  return text.replace(from, () => to);
}

const messages = (files: Record<string, string>) =>
  failure(() => load(contentWith(files))).message.split("\n");
const diagramMessages = (from: string, to: string) =>
  messages({ "diagrams/demo-trabajo.yaml": edit(VALID_DIAGRAM, from, to) });
const careerMessages = (from: string, to: string) =>
  messages({ "trayectoria.yaml": edit(VALID_CAREER, from, to) });

const DIAGRAM = "content/diagrams/demo-trabajo.yaml";
const CAREER = "content/trayectoria.yaml";
const SECRET = "zqxsecreto";

describe("valid YAML files", () => {
  const { projects, career, validated } = load(fixture("valid"));

  it("joins the diagram to its project and fills the defaults", () => {
    expect(validated).toEqual({ projects: 3, diagrams: 1 });
    const diagram = projects.find(({ slug }) => slug === "demo-trabajo")?.diagram;
    expect(diagram?.nodos.map(({ id }) => id)).toEqual(["portal", "base"]);
    expect(diagram?.flujos[0].bidireccional).toBe(false);
    expect(diagram?.etapas[1].retira).toEqual([]);
    expect(projects.find(({ slug }) => slug === "demo-personal")?.diagram).toBeUndefined();
  });

  it("returns the career", () => {
    expect(career.map(({ empleador }) => empleador)).toEqual(["empresa-demo"]);
  });

  it("accepts a diagram without routes or stages", () => {
    const text = VALID_DIAGRAM.slice(0, VALID_DIAGRAM.indexOf("recorridos:"));
    const root = contentWith({ "diagrams/demo-trabajo.yaml": text });
    expect(load(root).validated.diagrams).toBe(1);
  });

  it("accepts files that start with a BOM", () => {
    const root = contentWith({
      "diagrams/demo-trabajo.yaml": `\uFEFF${VALID_DIAGRAM}`,
      "trayectoria.yaml": `\uFEFF${VALID_CAREER}`,
    });
    expect(load(root).validated).toEqual({ projects: 3, diagrams: 1 });
  });

  it("validates the diagram of an idea without publishing it", () => {
    const root = contentWith({ "diagrams/demo-idea.yaml": VALID_DIAGRAM });
    const content = load(root);
    expect(content.validated.diagrams).toBe(2);
    expect(content.projects.filter(({ diagram }) => diagram)).toHaveLength(1);
  });
});

describe("diagrams", () => {
  it.each([
    ["layer", "capa: datos", `capa: ${SECRET}`, "10 · UNKNOWN_REFERENCE · nodos[1].capa"],
    ["flow start", "de: portal", `de: ${SECRET}`, "15 · UNKNOWN_REFERENCE · flujos[0].de"],
    ["flow end", "a: base }", `a: ${SECRET} }`, "15 · UNKNOWN_REFERENCE · flujos[0].a"],
    [
      "route node",
      "nodos: [portal, base]",
      `nodos: [portal, ${SECRET}]`,
      "19 · UNKNOWN_REFERENCE · recorridos[0].nodos[1]",
    ],
    [
      "route flow that is a node",
      "flujos: [f-portal-base]",
      "flujos: [portal]",
      "20 · UNKNOWN_REFERENCE · recorridos[0].flujos[0]",
    ],
    [
      "stage",
      "retira: [portal, f-portal-base]",
      `retira: [portal, ${SECRET}]`,
      "24 · UNKNOWN_REFERENCE · etapas[0].retira[1]",
    ],
  ])("rejects a reference to an unknown id: %s", (_name, from, to, issue) => {
    expect(diagramMessages(from, to)).toEqual([`${DIAGRAM}:${issue}`]);
  });

  it.each([
    [
      "label without `en`",
      '{ es: "Portal demo", en: "Demo portal" }',
      '{ es: "Portal demo" }',
      "7 · INVALID_FIELD · nodos[0].etiqueta.en",
    ],
    [
      "empty label",
      'en: "Demo portal"',
      'en: " "',
      "7 · INVALID_FIELD · nodos[0].etiqueta.en",
    ],
    ["coordinate", "capa: apps", "capa: apps\n    x: 10", "7 · INVALID_FIELD · nodos[0]"],
    ["unknown root key", "nodos:\n  - id", `${SECRET}: 1\nnodos:\n  - id`, "4 · INVALID_FIELD"],
    ["state", "estado: retiro", `estado: ${SECRET}`, "13 · INVALID_FIELD · nodos[1].estado"],
    ["id format", "id: consulta", "id: Consulta", "17 · INVALID_FIELD · recorridos[0].id"],
    ["repeated stage", "id: despues", "id: datos", "25 · DUPLICATE_ID · etapas[1].id"],
    ["broken YAML", "[portal, base]", `[portal, "${SECRET}]`, null],
  ])("rejects: %s", (_name, from, to, issue) => {
    const found = diagramMessages(from, to);
    if (issue) expect(found).toEqual([`${DIAGRAM}:${issue}`]);
    else expect(found).toEqual([expect.stringMatching(/^[^ ]+:\d+ · INVALID_YAML$/)]);
    expect(found.join()).not.toContain(SECRET);
  });

  it("shares one namespace between nodes and flows", () => {
    const text = VALID_DIAGRAM.replaceAll("f-portal-base", "base");
    expect(messages({ "diagrams/demo-trabajo.yaml": text })).toEqual([
      `${DIAGRAM}:15 · DUPLICATE_ID · flujos[0].id`,
    ]);
  });

  it.each([
    [
      "a layer without nodes",
      "nodos:\n",
      '  - { id: vacia, etiqueta: { es: "Vacía", en: "Empty" } }\nnodos:\n',
      "4 · INVALID_FIELD · capas[2]",
    ],
    [
      "a last stage without nodes",
      'detalle: { es: "Dos.", en: "Two." }',
      'detalle: { es: "Dos.", en: "Two." }, retira: [portal, base]',
      "25 · INVALID_FIELD · etapas[1].retira",
    ],
  ])("rejects %s: there would be nothing to place", (_name, from, to, issue) => {
    expect(diagramMessages(from, to)).toEqual([`${DIAGRAM}:${issue}`]);
  });

  it("requires layers, nodes and flows", () => {
    expect(messages({ "diagrams/demo-trabajo.yaml": "capas: []\n" })).toEqual([
      `${DIAGRAM}:1 · INVALID_FIELD · capas`,
      `${DIAGRAM}:1 · INVALID_FIELD · nodos`,
      `${DIAGRAM}:1 · INVALID_FIELD · flujos`,
    ]);
  });

  it("rejects a diagram without its entry", () => {
    expect(messages({ "diagrams/otro.yaml": VALID_DIAGRAM })).toEqual([
      "content/diagrams/otro.yaml · ORPHAN_DIAGRAM",
    ]);
  });

  it("only admits <slug>.yaml files", () => {
    const root = contentWith({ "diagrams/nota.txt": "", "diagrams/demo-idea.yml": "" });
    mkdirSync(path.join(root, "diagrams/demo-personal.yaml"));
    expect(failure(() => load(root)).message.split("\n")).toEqual([
      "content/diagrams/demo-idea.yml · UNEXPECTED_FILE",
      "content/diagrams/demo-personal.yaml · UNEXPECTED_FILE",
      "content/diagrams/nota.txt · UNEXPECTED_FILE",
    ]);
  });

  it("scans the values after YAML resolves their escapes", () => {
    expect(diagramMessages('"Portal demo"', '"\\x41cme Ficticia"')).toEqual([
      `${DIAGRAM}:7 · BLOCKLIST_MATCH`,
    ]);
  });
});

describe("career", () => {
  it.each([
    ["end before start", "fin: null", "fin: 2024-12", "4 · INVALID_FIELD · [0].fin"],
    ["missing end", "  fin: null\n", "", "1 · INVALID_FIELD · [0].fin"],
    ["role without `en`", ', en: "Test role"', "", "5 · INVALID_FIELD · [0].rol.en"],
    ["unknown key", "fin: null", `fin: null\n  ${SECRET}: 1`, "5 · INVALID_FIELD · [0]"],
    ["escaped blocklist", '"Texto de prueba."', '"\\x41cme Ficticia"', "6 · BLOCKLIST_MATCH"],
  ])("rejects: %s", (_name, from, to, issue) => {
    expect(careerMessages(from, to)).toEqual([`${CAREER}:${issue}`]);
  });

  it("rejects a repeated employer", () => {
    expect(messages({ "trayectoria.yaml": VALID_CAREER + VALID_CAREER })).toEqual([
      `${CAREER}:7 · DUPLICATE_ID · [1].empleador`,
    ]);
  });

  it("does not blame the entries when the file is broken", () => {
    expect(careerMessages('"Empresa ficticia"', `"${SECRET}`)).toEqual([
      expect.stringMatching(/^content\/trayectoria\.yaml:\d+ · INVALID_YAML$/),
    ]);
  });
});

describe("trayectoria.yaml that is not a list", () => {
  it.each([
    ["only comments", "# Nada por ahora.\n"],
    ["list inside another key", `empleos:\n${VALID_CAREER.replace(/^/gm, "  ")}`],
  ])("%s: reports only the file, not the entries", (_name, text) => {
    expect(messages({ "trayectoria.yaml": text })).toEqual([`${CAREER}:1 · INVALID_FIELD`]);
  });
});

describe("anchors, aliases and warnings", () => {
  it("reports a circular alias along with the other errors", () => {
    const found = messages({
      "trayectoria.yaml": edit(
        VALID_CAREER,
        '{ es: "Empresa ficticia", en: "Made-up company" }',
        `&${SECRET} { es: *${SECRET}, en: "x" }`,
      ),
      "projects/nuevo.md": entry({ tier: "9" }),
    });
    expect(found).toEqual([
      `${CAREER}:2 · INVALID_YAML`,
      "content/projects/nuevo.md:9 · INVALID_FIELD · tier",
    ]);
  });

  it.each([
    ["anchor alone", "detalle: { es: \"Dos.\"", `detalle: &${SECRET} { es: "Dos."`, 25],
    ["anchor on the line before its value", "nodos:\n  - id: portal", `nodos: &${SECRET}\n  - id: portal`, 4],
    ["anchor and alias", "nodos: [portal, base]", `nodos: [&${SECRET} portal, *${SECRET}]`, 19],
  ])("rejects in a diagram: %s", (_name, from, to, line) => {
    expect(diagramMessages(from, to)).toEqual([`${DIAGRAM}:${line} · INVALID_YAML`]);
  });

  it("rejects several documents in one file", () => {
    expect(messages({ "trayectoria.yaml": `${VALID_CAREER}---\n[]\n` })).toEqual([
      `${CAREER}:7 · INVALID_YAML`,
    ]);
  });

  it("emits no process warning, which would quote the content", () => {
    const emitWarning = vi.spyOn(process, "emitWarning").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      expect(careerMessages("fin: null", "fin: null\n  ? [Acme Ficticia]\n  : 1")).toEqual([
        `${CAREER}:5 · BLOCKLIST_MATCH`,
        // The key is not a plain text, so the line is the one of its row.
        `${CAREER}:1 · INVALID_FIELD · [0]`,
      ]);
      expect(emitWarning).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      vi.restoreAllMocks();
    }
  });
});

describe("employer of an entry", () => {
  it.each([
    ["missing in `trabajo`", { tipo: "trabajo" }, "2 · EMPLOYER_RULE"],
    ["unknown", { tipo: "trabajo", empleador: SECRET }, "14 · UNKNOWN_EMPLOYER"],
    ["in `personal`", { empleador: "empresa-demo" }, "14 · EMPLOYER_RULE"],
    ["in `cliente`, even null", { tipo: "cliente", empleador: "null" }, "14 · EMPLOYER_RULE"],
    ["null in `trabajo`", { tipo: "trabajo", empleador: "null" }, "14 · INVALID_FIELD"],
  ])("rejects: %s", (_name, fields, issue) => {
    expect(entryError(entry(fields)).message).toBe(
      `content/projects/nuevo.md:${issue} · empleador`,
    );
  });

  it("accepts a known employer", () => {
    const text = entry({ tipo: "trabajo", empleador: "empresa-demo" });
    expect(load(contentWith({ "projects/nuevo.md": text })).validated.projects).toBe(4);
  });
});
