import { describe, expect, it } from "vitest";
import { BODY, BODY_EN, contentWith, entry, failure, load } from "./content-helpers";

const messages = (files: Record<string, string>) =>
  failure(() => load(contentWith(files))).message.split("\n");
const withText = (text: string) => ({ "projects/nuevo.md": entry({}, BODY.replace("Texto.", text)) });

// The body starts at line 15 of the file, so the first text is at line 17.
describe("terms that Markdown splits and the page shows whole", () => {
  it.each([
    ["bold between words", "De **Acme** Ficticia."],
    ["emphasis inside a word", "De Ac**me** Ficticia."],
    ["strikethrough", "De ~~Acme~~ Ficticia."],
    ["code", "De `Acme` Ficticia."],
    ["a link", "De Acme [Ficticia](https://example.com)."],
    ["an escape", "De Acme\\-Ficticia."],
    ["an entity", "De &#65;cme Ficticia."],
    ["a quote in two lines", "> De Acme\n> Ficticia."],
    ["a hard line break", "De **Acme**  \nFicticia."],
    ["a link address", "[Texto](https://example.com/&#97;cme-ficticia)"],
    ["a link title", '[Texto](https://example.com "&#65;cme Ficticia")'],
    ["a table cell", "| a |\n| - |\n| **Acme** Ficticia |"],
  ])("finds one split by %s", (name, text) => {
    const line = name === "a table cell" ? 19 : 17;
    expect(messages(withText(text))).toEqual([
      `content/projects/nuevo.md:${line} · BLOCKLIST_MATCH`,
    ]);
  });

  it("finds one in an image description, besides the image itself", () => {
    expect(messages(withText("![Acme&#32;Ficticia](https://example.com/a.png)"))).toEqual([
      "content/projects/nuevo.md:17 · BLOCKLIST_MATCH",
      "content/projects/nuevo.md:17 · IMAGE_NOT_ALLOWED · cuerpo",
    ]);
  });

  it("reports a match once, also when it is written whole", () => {
    expect(messages(withText("De Acme Ficticia y **Acme** Ficticia."))).toHaveLength(1);
  });

  it("scans translations, entries left out and the about page", () => {
    const blocked = "**Acme** Ficticia";
    expect(
      messages({
        "projects/nuevo.md": entry({ estado: "por-publicar" }, BODY.replace("Texto.", blocked)),
        "projects/nuevo.en.md": `---\ntitulo: New\n---\n${BODY_EN.replace("Text.", blocked)}`,
        "pages/about.md": `Texto.\n\n${blocked}\n`,
      }).sort(),
    ).toEqual([
      "content/pages/about.md:3 · BLOCKLIST_MATCH",
      "content/projects/nuevo.en.md:6 · BLOCKLIST_MATCH",
      "content/projects/nuevo.md:17 · BLOCKLIST_MATCH",
    ]);
  });

  it("does not join texts of different blocks", () => {
    const text = "De **Acme**\n\nFicticia.";
    expect(() => load(contentWith(withText(text)))).not.toThrow();
  });

  it("scans each section as the page gets it, without its leading spaces", () => {
    // Four spaces make a code block, unless the text is trimmed first.
    const body = BODY.replace("## Enfoque\n\nTexto.", "## Enfoque\n\n\n    **Acme** Ficticia.");
    expect(messages({ "projects/nuevo.md": entry({}, body) })).toEqual([
      "content/projects/nuevo.md:22 · BLOCKLIST_MATCH",
    ]);
  });

  it("scans the about page as the page gets it, without its leading spaces", () => {
    expect(messages({ "pages/about.md": "\n    **Acme** Ficticia.\n" })).toEqual([
      "content/pages/about.md:2 · BLOCKLIST_MATCH",
    ]);
  });

  it("scans the whole body if its sections are not valid", () => {
    const body = BODY.replace("## Enfoque", "## Otro").replace("Texto.", "**Acme** Ficticia.");
    expect(messages({ "projects/nuevo.md": entry({}, body) }).sort()).toEqual([
      "content/projects/nuevo.md:17 · BLOCKLIST_MATCH",
      "content/projects/nuevo.md:19 · INVALID_BODY · cuerpo",
    ]);
  });

  it("scans the title of each section, with its note in parentheses", () => {
    const body = BODY.replace("## Enfoque", "## Enfoque (con **Acme** Ficticia)");
    const translated = BODY_EN.replace("## Results", "## Results (<!-- note -->)");
    expect(
      messages({
        "projects/nuevo.md": entry({}, body),
        "projects/nuevo.en.md": `---\ntitulo: New\n---\n${translated}`,
      }).sort(),
    ).toEqual([
      "content/projects/nuevo.en.md:20 · RAW_HTML · cuerpo",
      "content/projects/nuevo.md:19 · BLOCKLIST_MATCH",
    ]);
  });

  it("scans code, also inside a quote", () => {
    expect(messages(withText("> ~~~\n> Acme\n> Ficticia\n> ~~~"))).toEqual([
      "content/projects/nuevo.md:17 · BLOCKLIST_MATCH",
    ]);
  });
});

describe("raw HTML", () => {
  it.each([
    ["a comment", "<!-- zqxsecreto -->", [17]],
    ["a comment inside a paragraph", "Texto <!-- zqxsecreto --> y más.", [17]],
    ["a comment left open", "<!-- zqxsecreto", [17]],
    ["a comment left open inside a paragraph", "Texto <!-- zqxsecreto", [17]],
    ["a block", "Texto.\n\n<div>zqxsecreto</div>", [19]],
    ["inline tags, once per line", "Un <b>zqxsecreto</b>\ny <br> otro.", [17, 18]],
    ["a tag inside a list", "- Uno\n- <span>zqxsecreto</span>", [18]],
  ])("rejects %s", (_name, text, lines) => {
    expect(messages(withText(text))).toEqual(
      lines.map((line) => `content/projects/nuevo.md:${line} · RAW_HTML · cuerpo`),
    );
  });

  it("is rejected in translations, entries left out and the about page", () => {
    const html = "<!-- nota -->";
    expect(
      messages({
        "projects/nuevo.md": entry({ estado: "idea" }, BODY.replace("Texto.", html)),
        "projects/nuevo.en.md": `---\ntitulo: New\n---\n${BODY_EN.replace("Text.", html)}`,
        "pages/about.md": `Texto.\n\n${html}\n`,
        "pages/about.en.md": `\n\n${html}\n`,
      }).sort(),
    ).toEqual([
      "content/pages/about.en.md:3 · RAW_HTML · cuerpo",
      "content/pages/about.md:3 · RAW_HTML · cuerpo",
      "content/projects/nuevo.en.md:6 · RAW_HTML · cuerpo",
      "content/projects/nuevo.md:17 · RAW_HTML · cuerpo",
    ]);
  });

  it("does not hide the sections after a comment left open", () => {
    const body = BODY.replace("Texto.", "<!-- nota").replace("Texto.", "**Acme** Ficticia.");
    expect(messages({ "projects/nuevo.md": entry({}, body) }).sort()).toEqual([
      "content/projects/nuevo.md:17 · RAW_HTML · cuerpo",
      "content/projects/nuevo.md:21 · BLOCKLIST_MATCH",
    ]);
  });

  it("admits tags written as code and links between angle brackets", () => {
    const text = "Usa `<b>` y `<!-- -->`.\n\n~~~html\n<!-- a -->\n~~~\n\n<https://example.com>";
    expect(() => load(contentWith(withText(text)))).not.toThrow();
  });
});

describe("images", () => {
  it.each([
    ["with an address", "![zqxsecreto](zqxsecreto.png)", 17],
    ["inside a link", "Texto.\n\n[![zqxsecreto](a.png)](https://example.com)", 19],
    ["by reference", "![zqxsecreto][a]\n\n[a]: https://example.com/a.png", 17],
  ])("rejects one %s, without quoting it", (_name, text, line) => {
    expect(messages(withText(text))).toEqual([
      `content/projects/nuevo.md:${line} · IMAGE_NOT_ALLOWED · cuerpo`,
    ]);
  });

  it("is rejected in the about page too", () => {
    expect(messages({ "pages/about.md": "Texto.\n\n![a](a.png)\n" })).toEqual([
      "content/pages/about.md:3 · IMAGE_NOT_ALLOWED · cuerpo",
    ]);
  });

  it("admits one written as code", () => {
    expect(() => load(contentWith(withText("Usa `![a](a.png)`.")))).not.toThrow();
  });
});
