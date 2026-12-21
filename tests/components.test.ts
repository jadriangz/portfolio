import { NextIntlClientProvider } from "next-intl";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DiagramControls, type DiagramLabels } from "@/components/diagram-controls";
import { Period } from "@/components/period";
import es from "../messages/es.json";

const text = (html: string) => html.replace(/<[^>]*>/g, "");

describe("period", () => {
  const period = (props: Parameters<typeof Period>[0]) =>
    text(
      renderToStaticMarkup(
        createElement(
          NextIntlClientProvider,
          { locale: "es", messages: es, timeZone: "UTC" } as Parameters<typeof NextIntlClientProvider>[0],
          createElement(Period, props),
        ),
      ),
    );

  it("tells a paused entry from an ongoing one", () => {
    expect(period({ start: "2026-01", end: null })).toMatch(/– Actualidad$/);
    expect(period({ start: "2026-01", end: null, paused: true })).toMatch(/– En pausa$/);
  });

  it("shows the end of a paused entry that has one", () => {
    expect(period({ start: "2026-01", end: "2026-03", paused: true })).not.toContain("En pausa");
  });
});

describe("diagram as text", () => {
  const system = (id: string) => ({ id, name: `Sistema ${id}`, detail: "Texto." });
  const flow = (id: string, from: string, to: string) => ({ id, from, to, both: false });
  const list = (retired: string[]) => {
    const props: Parameters<typeof DiagramControls>[0] = {
      text: {
        layers: [{ id: "capa", name: "Capa", systems: ["a", "b", "c"].map(system) }],
        flows: [flow("ab", "a", "b"), flow("bc", "b", "c")],
        routes: [],
        stages: [{ id: "hoy", name: "Hoy", detail: "Etapa.", retired }],
      },
      labels: es.Diagram satisfies DiagramLabels,
      hasFinal: false,
      children: null,
    };
    return text(renderToStaticMarkup(createElement(DiagramControls, props)));
  };

  it("names what a stage leaves out, and the flows retired on their own", () => {
    expect(list(["a", "ab", "bc"])).toContain(
      "Hoy: Etapa. Sin uso en esta etapa: Sistema a, Sistema b → Sistema c.",
    );
  });

  it("adds nothing to a stage that uses everything", () => {
    expect(list([])).not.toContain("Sin uso");
  });
});
