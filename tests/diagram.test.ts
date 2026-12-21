import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { DiagramSvg } from "@/components/diagram-svg";
import { caseUrl } from "@/config/site";
import type { Diagram } from "@/lib/content";
import {
  altText,
  describeDiagram,
  layoutVariants,
  legibleVariants,
  onlyStage,
  finalStage,
  retiredIn,
  type Box,
  type DiagramLayout,
  type LayoutFlow,
  type Point,
  VARIANTS,
} from "@/lib/diagram";
import { fits } from "@/lib/diagram/layout";
import { measure, textWidth, wrapText } from "@/lib/diagram/text";

const text = (es: string, en = es) => ({ es, en });
const node = (id: string, capa: string, name = `Sistema ${id}`): Diagram["nodos"][number] => ({
  id,
  capa,
  etiqueta: text(name, `System ${id}`),
  detalle: text("Texto ficticio.", "Made-up text."),
});
const flow = (id: string, de: string, a: string, etiqueta?: string): Diagram["flujos"][number] => ({
  id,
  de,
  a,
  bidireccional: false,
  ...(etiqueta && { etiqueta: text(etiqueta) }),
});

/** `viejo` is replaced by `nuevo` in the last stage, which also drops the flow `f-extra`. */
const small: Diagram = {
  capas: [
    { id: "apps", etiqueta: text("Aplicaciones", "Applications") },
    { id: "puente", etiqueta: text("Puente", "Bridge") },
    { id: "datos", etiqueta: text("Datos", "Data") },
  ],
  nodos: [
    node("viejo", "puente"),
    node("nuevo", "apps"),
    node("base", "datos"),
    node("copia", "datos"),
  ],
  flujos: [
    flow("f-viejo", "viejo", "base"),
    flow("f-nuevo", "nuevo", "base", "Captura demo"),
    flow("f-extra", "nuevo", "copia"),
    flow("f-sube", "copia", "nuevo", "Archivo demo"),
  ],
  recorridos: [],
  etapas: [
    { id: "antes", etiqueta: text("Antes"), detalle: text("Uno."), retira: ["nuevo"] },
    { id: "final", etiqueta: text("Final"), detalle: text("Dos."), retira: ["viejo", "f-extra"] },
  ],
};

/**
 * 30 made-up nodes in 5 layers, with flows in both directions and some labels. `target` picks
 * the end of each flow: it decides whether the diagram is one piece or several.
 */
function large(target: (i: number) => number): Diagram {
  const capas = Array.from({ length: 5 }, (_, i) => ({ id: `capa-${i}`, etiqueta: text(`Capa demo ${i}`) }));
  const names = ["Demo", "Servicio de ejemplo", "Portal ficticio de pruebas", "Base-demo"];
  const nodos = Array.from({ length: 30 }, (_, i) =>
    node(`n-${i}`, `capa-${i % 5}`, `${names[i % names.length]} ${i}`),
  );
  const flujos = Array.from({ length: 42 }, (_, i) =>
    flow(`f-${i}`, `n-${(i * 7) % 30}`, `n-${target(i) % 30}`, i % 3 ? undefined : `Flujo demo ${i}`),
  ).filter(({ de, a }) => de !== a);
  return { capas, nodos, flujos, recorridos: [], etapas: [] };
}

const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const overlaps = (boxes: Box[]) =>
  boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => overlap(a, b)).map((b) => [a, b]));

const inside = (inner: Box, outer: Box) =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width + 0.1 &&
  inner.y + inner.height <= outer.y + outer.height + 0.1;

const segments = ({ points }: LayoutFlow): [Point, Point][] =>
  points.slice(1).map((point, i) => [points[i], point]);

/** The box a segment fills, shrunk so that touching an edge does not count. */
const segmentBox = ([a, b]: [Point, Point]): Box => ({
  x: Math.min(a.x, b.x) - 0.1,
  y: Math.min(a.y, b.y) - 0.1,
  width: Math.abs(a.x - b.x) + 0.2,
  height: Math.abs(a.y - b.y) + 0.2,
});
const shrink = ({ x, y, width, height }: Box): Box => ({
  x: x + 0.5,
  y: y + 0.5,
  width: width - 1,
  height: height - 1,
});

describe("stages", () => {
  const [before, last] = small.etapas;

  it("retires a flow along with either of its ends", () => {
    expect(retiredIn(small, before)).toEqual(new Set(["nuevo", "f-nuevo", "f-extra", "f-sube"]));
    expect(retiredIn(small, last)).toEqual(new Set(["viejo", "f-extra", "f-viejo"]));
    expect(retiredIn(small, undefined)).toEqual(new Set());
  });

  it("is not cumulative and ends in the last one", () => {
    expect(finalStage(small)).toBe(last);
    expect(finalStage({ ...small, etapas: [] })).toBeUndefined();
  });

  it("keeps only what a stage uses, without empty layers", () => {
    const { capas, nodos, flujos } = onlyStage(small, last);
    expect(capas.map(({ id }) => id)).toEqual(["apps", "datos"]);
    expect(nodos.map(({ id }) => id)).toEqual(["nuevo", "base", "copia"]);
    expect(flujos.map(({ id }) => id)).toEqual(["f-nuevo", "f-sube"]);
  });
});

describe("text", () => {
  it("wraps at spaces and after hyphens, without losing text", () => {
    expect(wrapText("Portal ficticio demo", 60, 12)).toEqual(["Portal", "ficticio", "demo"]);
    expect(wrapText("Demo-generation apps", 70, 12)).toEqual(["Demo-", "generation", "apps"]);
    expect(wrapText("Demo e-invoices", 60, 12)).toEqual(["Demo", "e-invoices"]);
    expect(wrapText("Demo / A + B", 500, 12)).toEqual(["Demo / A + B"]);
  });

  it("gives a long word its own line and room for it", () => {
    const lines = wrapText("a palabrademasiadolarga b", 40, 12);
    expect(lines).toEqual(["a", "palabrademasiadolarga", "b"]);
    expect(measure(lines, 12, 15)).toEqual({
      width: Math.ceil(textWidth("palabrademasiadolarga", 12)),
      height: 45,
    });
  });
});

describe.each([
  ["small", small],
  ["30 nodes in separate parts", large((i) => i * 11 + 3)],
  ["30 connected nodes", large((i) => i * i + 1)],
])("layout of %s", (_name, diagram) => {
  describe.each(["es", "en"] as const)("%s", (locale) => {
    let layouts: Awaited<ReturnType<typeof layoutVariants>>;
    beforeAll(async () => {
      layouts = await layoutVariants(diagram, locale);
    }, 60_000);

    it("is the same every time", { timeout: 60_000 }, async () => {
      expect(await layoutVariants(diagram, locale)).toEqual(layouts);
    });

    it("has no overlapping boxes, inside their layer, in layer order", () => {
      for (const layout of Object.values(layouts)) {
        expect(overlaps(layout.nodes)).toEqual([]);
        expect(overlaps(layout.layers)).toEqual([]);
        for (const item of layout.nodes) expect(inside(item, layout.layers[item.layer])).toBe(true);
        const starts = layout.layers.map(({ x, y }) => x + y);
        expect(starts).toEqual(starts.toSorted((a, b) => a - b));
      }
    });

    it("fits everything in the drawing", () => {
      for (const { width, height, layers, nodes, flows } of Object.values(layouts)) {
        const canvas = { x: 0, y: 0, width, height };
        const labels = flows.flatMap(({ label }) => label ?? []);
        for (const box of [...layers, ...nodes, ...labels]) expect(inside(box, canvas)).toBe(true);
        for (const { x, y } of flows.flatMap(({ points }) => points)) {
          expect(inside({ x, y, width: 0, height: 0 }, canvas)).toBe(true);
        }
      }
    });

    it("puts each label on its own flow and on no other", () => {
      for (const { flows } of Object.values(layouts)) {
        for (const { id, label } of flows) {
          if (!label) continue;
          const touching = flows.filter((item) =>
            segments(item).some((segment) => overlap(segmentBox(segment), shrink(label))),
          );
          expect(touching.map((item) => item.id)).toEqual([id]);
        }
      }
    });

    it("draws no flow over a box, and no label over a box or another label", () => {
      for (const { nodes, flows } of Object.values(layouts)) {
        const lines = flows.flatMap(segments).map(segmentBox);
        const labels = flows.flatMap(({ label }) => label ?? []);
        for (const box of nodes) {
          expect(lines.filter((line) => overlap(line, shrink(box)))).toEqual([]);
          expect(labels.filter((label) => overlap(label, box))).toEqual([]);
        }
        expect(overlaps(labels)).toEqual([]);
      }
    });
  });
});

describe("variants", () => {
  const labelsOf = ({ flows }: DiagramLayout) => flows.flatMap(({ label }) => label?.lines ?? []);
  const ids = (items: { id: string }[]) => items.map(({ id }) => id);

  it("prints only the final stage, with the labels of its flows", async () => {
    const { horizontal, vertical, verticalFinal, print } = await layoutVariants(small, "es");
    expect(ids(print.nodes)).toEqual(["nuevo", "base", "copia"]);
    expect(ids(print.flows)).toEqual(["f-nuevo", "f-sube"]);
    expect(labelsOf(print).join(" ")).toBe("Captura demo Archivo demo");
    expect(ids(verticalFinal!.nodes)).toEqual(ids(print.nodes));
    expect(labelsOf(verticalFinal!)).toEqual([]);
    for (const screen of [horizontal, vertical]) {
      expect(ids(screen.nodes)).toEqual(ids(small.nodos));
      expect(ids(screen.flows)).toEqual(ids(small.flujos));
      expect(labelsOf(screen)).toEqual([]);
    }
  });

  it("has no drawing of the final stage if it retires nothing", async () => {
    const layouts = await layoutVariants({ ...small, etapas: [] }, "es");
    expect(layouts).not.toHaveProperty("verticalFinal");
  });

  it("starts each flow in its source and ends it in its target", async () => {
    for (const { nodes, flows } of Object.values(await layoutVariants(small, "es"))) {
      for (const { id, points } of flows) {
        const { de, a } = small.flujos.find((item) => item.id === id)!;
        for (const [point, end] of [[points[0], de], [points.at(-1)!, a]] as const) {
          const box = nodes.find((item) => item.id === end)!;
          const grown = { x: box.x - 1, y: box.y - 1, width: box.width + 2, height: box.height + 2 };
          expect(inside({ ...point, width: 0, height: 0 }, grown)).toBe(true);
        }
      }
    }
  });
});

describe("legibility", () => {
  const renamed = (name: string): Diagram => ({
    ...small,
    nodos: small.nodos.map((item) => ({ ...item, etiqueta: text(name) })),
  });
  const column = (count: number): Diagram => ({
    ...small,
    capas: Array.from({ length: count }, (_, i) => ({ id: `c-${i}`, etiqueta: text("Capa") })),
    nodos: Array.from({ length: count }, (_, i) => node(`n-${i}`, `c-${i}`)),
    flujos: [flow("f-0", "n-0", "n-1")],
    etapas: [],
  });

  it("accepts what fits", async () => {
    expect(await legibleVariants(small, "es")).toEqual(await layoutVariants(small, "es"));
  });

  it("fails if the text would shrink, without quoting content", async () => {
    const wide = legibleVariants(renamed("x".repeat(120)), "es");
    await expect(wide).rejects.toThrow(/^Diagram too big to read: \w+ \(es\), [\d.]+ x [\d.]+ px$/);
  });

  it("limits the height on paper", async () => {
    const { print } = await layoutVariants(column(16), "es");
    expect(print.width).toBeLessThanOrEqual(VARIANTS.print.maxWidth);
    expect(print.height).toBeGreaterThan(VARIANTS.print.maxHeight!);
    expect(fits(print, VARIANTS.print)).toBe(false);
  });
});

describe("markup", () => {
  it.each(["horizontal", "vertical", "verticalFinal", "print"] as const)("%s drawing", async (variant) => {
    const layout = (await layoutVariants(small, "es"))[variant]!;
    const retired = retiredIn(small, finalStage(small));
    const svg = renderToStaticMarkup(
      createElement(DiagramSvg, { diagram: small, layout, retired, labelledBy: "alt" }),
    );
    expect(svg.replaceAll("><", ">\n<")).toMatchSnapshot();
  });
});

describe("address of a case", () => {
  it("has the language and the slug", () => {
    for (const site of ["https://demo.example", "https://demo.example/"]) {
      expect(caseUrl("en", "demo", site)).toBe("https://demo.example/en/projects/demo");
    }
  });
});

describe("texts", () => {
  it("names only the systems of the final stage in the text alternative", () => {
    expect(altText(small, "en")).toBe("Applications: System nuevo. Data: System base, System copia.");
  });

  it("lists every stage, with the flows that go with each retired system", () => {
    const { layers, flows, stages } = describeDiagram(small, "es");
    expect(layers.flatMap(({ systems }) => systems)).toHaveLength(small.nodos.length);
    expect(flows[1]).toEqual({ id: "f-nuevo", from: "nuevo", to: "base", both: false, label: "Captura demo" });
    expect(stages.map(({ retired }) => retired)).toEqual([
      ["nuevo", "f-nuevo", "f-extra", "f-sube"],
      ["viejo", "f-extra", "f-viejo"],
    ]);
  });
});
