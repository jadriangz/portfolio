import { describe, expect, it } from "vitest";
import {
  careerRows,
  deriveSummary,
  featuredProjects,
  groupProjects,
  localizeProject,
  truncate,
} from "@/lib/content/view";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { BODY, BODY_EN, codes, contentWith, entry, failure, fixture, load } from "./content-helpers";

const slugs = (projects: readonly { slug: string }[]) => projects.map(({ slug }) => slug);

describe("entries left out by `estado`", () => {
  const held = (fields = {}, body = BODY) =>
    contentWith({ "projects/nuevo.md": entry({ estado: "por-publicar", ...fields }, body) });

  it("validates them, leaves them out and counts them apart", () => {
    const before = load(fixture("valid"));
    expect(before.excluded).toBe(1); // demo-idea
    const { projects, validated, excluded } = load(held());
    expect(validated.projects).toBe(4);
    expect(excluded).toBe(2);
    expect(slugs(projects)).toEqual(slugs(before.projects));
  });

  it.each(["en-curso", "pausado"])("publishes %s", (estado) => {
    expect(slugs(load(held({ estado })).projects)).toContain("nuevo");
  });

  it("still applies the blocklist and the schema", () => {
    const blocked = held({}, BODY.replace("Texto.", "Texto de Acme Ficticia."));
    expect(codes(failure(() => load(blocked)))).toEqual(["BLOCKLIST_MATCH"]);
    expect(codes(failure(() => load(held({ tier: "9" }))))).toEqual(["INVALID_FIELD"]);
  });

  it("does not link them from the career timeline", () => {
    const root = held({ tipo: "trabajo", empleador: "empresa-demo" });
    const { career, projects } = load(root);
    expect(careerRows(career, projects).map((row) => slugs(row.projects))).toEqual([
      ["demo-trabajo"],
    ]);
  });
});

describe("summary", () => {
  it("is the first paragraph, without Markdown", () => {
    const body =
      "- Lista\n\nUn **texto** con\n`código` y [enlace](https://example.com).\n\nOtro.";
    expect(deriveSummary(body)).toBe("Un texto con código y enlace.");
  });

  it("reads the same Markdown as the page", () => {
    expect(deriveSummary("Un ~~texto~~ tachado.")).toBe("Un texto tachado.");
  });

  it("falls back to the first block", () => {
    expect(deriveSummary("- Uno")).toBe("Uno");
  });

  it("is cut at a word boundary, within the limit", () => {
    const text = "palabra ".repeat(40).trim();
    const cut = truncate(text);
    expect(cut.length).toBeLessThanOrEqual(160);
    expect(cut).toMatch(/^(palabra )*palabra…$/);
    expect(truncate("a".repeat(200))).toHaveLength(160);
    expect(truncate("a".repeat(160))).toBe("a".repeat(160));
    expect(truncate(`${"a".repeat(159)} bb`).length).toBeLessThanOrEqual(160);
  });
});

describe("languages", () => {
  const { projects } = load(fixture("valid"));
  const bySlug = (slug: string) => projects.find((project) => project.slug === slug)!;

  it("uses the translation when there is one", () => {
    expect(localizeProject(bySlug("demo-personal"), "en")).toMatchObject({
      titulo: "Test project",
      lang: "en",
    });
    expect(localizeProject(bySlug("demo-personal"), "es").lang).toBe("es");
  });

  it("falls back to Spanish and says so", () => {
    expect(localizeProject(bySlug("demo-trabajo"), "en")).toMatchObject({
      titulo: "Proyecto de prueba",
      resumen: "Texto ficticio de prueba.",
      lang: "es",
    });
  });

  it("takes the role from the translation, or leaves it in Spanish", () => {
    const role = (extra: string) => {
      const root = contentWith({
        "projects/nuevo.md": entry({ rol: "Desarrollo" }),
        "projects/nuevo.en.md": `---\ntitulo: New\n${extra}---\n${BODY_EN}`,
      });
      const project = load(root).projects.find(({ slug }) => slug === "nuevo")!;
      expect(localizeProject(project, "es").rol).toEqual({ text: "Desarrollo", lang: "es" });
      return localizeProject(project, "en").rol;
    };
    expect(role("rol: Development\n")).toEqual({ text: "Development", lang: "en" });
    expect(role("")).toEqual({ text: "Desarrollo", lang: "es" });
  });

  it("splits the body into its 6 sections, without their titles", () => {
    const { sections } = localizeProject(bySlug("demo-personal"), "en");
    expect(sections.map(({ key }) => key)).toEqual(Object.keys(en.Case.section));
    expect(sections.every(({ body }) => body === "Made-up test text.")).toBe(true);
  });

  it("has the same UI texts in both", () => {
    const keys = (value: object, at = ""): string[] =>
      Object.entries(value).flatMap(([key, item]) =>
        typeof item === "object" ? keys(item, `${at}${key}.`) : [`${at}${key}`],
      );
    expect(keys(en).sort()).toEqual(keys(es).sort());
  });
});

describe("groups and order", () => {
  it("puts entries with `orden` first, ascending, and the rest by period", () => {
    const add = (slug: string, fields: Record<string, string>) => ({
      [`projects/${slug}.md`]: entry({ slug, destacado: "true", ...fields }),
    });
    const { career, projects } = load(
      contentWith({
        ...add("segundo", { orden: "2" }),
        ...add("primero", { orden: "1", inicio: "2020-01", estado: "terminado", fin: "2020-02" }),
        ...add("empate", { orden: "2", inicio: "2026-03" }),
      }),
    );
    const independent = ["primero", "empate", "segundo", "demo-personal"];
    expect(slugs(groupProjects(career, projects).independent)).toEqual(independent);
    expect(slugs(featuredProjects(projects))).toEqual([
      ...independent.slice(0, 3),
      "demo-trabajo",
      "demo-personal",
    ]);
  });

  it.each(["1.5", "primero", "null"])("rejects orden: %s", (orden) => {
    const root = contentWith({ "projects/nuevo.md": entry({ orden }) });
    expect(codes(failure(() => load(root)))).toEqual(["INVALID_FIELD"]);
  });

  it("splits work from independent projects, ongoing first", () => {
    const root = contentWith({
      "projects/cliente-demo.md": entry({ slug: "cliente-demo", tipo: "cliente" }),
      "projects/viejo.md": entry({ slug: "viejo", estado: "terminado", fin: "2026-02" }),
    });
    const { career, projects } = load(root);
    const { work, independent } = groupProjects(career, projects);
    expect(work.map((row) => [row.employer.empleador, slugs(row.projects)])).toEqual([
      ["empresa-demo", ["demo-trabajo"]],
    ]);
    expect(slugs(independent)).toEqual(["cliente-demo", "demo-personal", "viejo"]);
    expect(slugs(featuredProjects(projects))).toEqual(["demo-trabajo", "demo-personal"]);
  });
});
