import path from "node:path";
import { describe, expect, it } from "vitest";
import { localizePage } from "@/lib/content/view";
import { contentWith, failure, fixture, load } from "./content-helpers";

const lines = (files: Record<string, string>) =>
  failure(() => load(contentWith(files))).message.split("\n");

describe("content/pages", () => {
  it("loads the text in both languages", () => {
    const about = load(fixture("valid")).about!;
    expect(localizePage(about, "en")).toMatchObject({ body: "Made-up test text.", lang: "en" });
    expect(localizePage(about, "es").resumen).toBe("Texto ficticio de prueba.");
    expect(localizePage({ es: about.es }, "en").lang).toBe("es");
  });

  it("loads the stack of the home page in its order", () => {
    expect(load(fixture("valid")).home?.stack).toEqual(["Demo", "Ejemplo"]);
  });

  it("applies the blocklist", () => {
    expect(lines({ "pages/about.en.md": "Text.\n\nFrom Acmé-Ficticia.\n" })).toEqual([
      "content/pages/about.en.md:3 · BLOCKLIST_MATCH",
    ]);
  });

  it.each([
    ["an empty text", "about.md", "\n", ":1 · INVALID_BODY · cuerpo"],
    ["frontmatter", "about.md", "---\ntitulo: a\n---\nTexto.", ":1 · INVALID_BODY · cuerpo"],
    ["home data without a stack", "home.yaml", "stack: []", ":1 · INVALID_FIELD · stack"],
    ["unknown keys in home", "home.yaml", "stack: [Demo]\notra: 1", ":2 · INVALID_FIELD"],
    ["blocked terms in home", "home.yaml", "stack:\n  - Demo\n  - Acmé_ficticia", ":3 · BLOCKLIST_MATCH"],
    ["other files", "otra.md", "Texto.", " · UNEXPECTED_FILE"],
  ])("rejects %s", (_name, file, text, error) => {
    expect(lines({ [`pages/${file}`]: text })).toEqual([`content/pages/${file}${error}`]);
  });

  it("rejects a translation without its original", () => {
    const root = contentWith({ "solo/about.en.md": "Text." });
    const run = () => load(root, { pagesDir: path.join(root, "solo") });
    expect(failure(run).message).toContain("content/pages/about.en.md · ORPHAN_TRANSLATION");
  });
});

describe("messages", () => {
  const withMessages = (files: Record<string, string>) => {
    const messages = contentWith(files);
    return () =>
      load(fixture("valid"), {
        messagesDir: path.join(messages, "ui"),
        blocklist: ["acme ficticia", "zqx"],
      });
  };
  const errors = (files: Record<string, string>) => failure(withMessages(files)).message.split("\n");

  it("accepts clean texts, also a short term inside a word", () => {
    expect(withMessages({ "ui/es.json": '{ "a": "Texto azqxo" }' })).not.toThrow();
  });

  it("finds terms with the same rules as content/", () => {
    expect(
      errors({ "ui/es.json": '{\n  "a": "Texto",\n  "b": { "c": "De ACMÉ_ficticia" },\n  "d": "Un zqx."\n}' }),
    ).toEqual(["messages/es.json:3 · BLOCKLIST_MATCH", "messages/es.json:4 · BLOCKLIST_MATCH"]);
  });

  it("finds terms hidden by a JSON escape", () => {
    expect(errors({ "ui/es.json": '{\n  "a": "\\u0061cme ficticia"\n}' })).toEqual([
      "messages/es.json:2 · BLOCKLIST_MATCH",
    ]);
  });

  it("rejects other files", () => {
    expect(errors({ "ui/notas.txt": "Texto." })).toEqual(["messages/notas.txt · UNEXPECTED_FILE"]);
  });
});
