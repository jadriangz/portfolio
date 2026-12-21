import type { Diagram, Locale } from "@/lib/content";
import { fits, layoutDiagram, type Attempt, type DiagramLayout, type LayoutOptions } from "./layout";
import { finalStage, onlyStage, retiredIn } from "./stages";

export type { Box, DiagramLayout, LayoutFlow, LayoutNode, Point, TextBox } from "./layout";
export { FONT_SIZE, LINE_HEIGHT } from "./layout";
export { describeDiagram, altText, type DiagramText } from "./describe";
export { finalStage, onlyStage, retiredIn, type Stage } from "./stages";

export type Variant = "horizontal" | "vertical" | "verticalFinal" | "print";

const straight = (perRow: number): Attempt => ({ perRow, placement: "NETWORK_SIMPLEX" });
const narrow = (perRow: number): Attempt => ({ perRow, placement: "SIMPLE" });

// Widths at which the text keeps its 12px (9pt on paper): the page at 768px, a phone of 360px
// and an A4 sheet. Flow labels only fit on paper; on screen they go in the panel and the list.
export const VARIANTS: Record<Variant, LayoutOptions> = {
  horizontal: {
    direction: "RIGHT",
    maxWidth: 728,
    nodeWidth: 74,
    attempts: [straight(4), straight(7), straight(12)],
    seed: 4,
    flowLabels: false,
  },
  vertical: {
    direction: "DOWN",
    maxWidth: 320,
    nodeWidth: 74,
    attempts: [narrow(3), narrow(2)],
    seed: 4,
    flowLabels: false,
  },
  verticalFinal: {
    direction: "DOWN",
    maxWidth: 320,
    nodeWidth: 74,
    attempts: [straight(2), straight(3), narrow(3), narrow(2)],
    seed: 23,
    flowLabels: false,
  },
  print: {
    direction: "DOWN",
    maxWidth: 680,
    maxHeight: 888, // The 235mm of `.dg-print`.
    nodeWidth: 96,
    attempts: [straight(3), straight(4), straight(2), narrow(2)],
    seed: 1,
    flowLabels: true,
  },
};

export type DiagramLayouts = {
  horizontal: DiagramLayout;
  vertical: DiagramLayout;
  /** What a phone shows first. Missing if the final stage retires nothing: same as `vertical`. */
  verticalFinal?: DiagramLayout;
  print: DiagramLayout;
};

/** The drawings of a diagram, in one language. Paper only gets the final stage. */
export async function layoutVariants(diagram: Diagram, locale: Locale): Promise<DiagramLayouts> {
  const last = finalStage(diagram);
  const current = onlyStage(diagram, last);
  const [horizontal, vertical, print, verticalFinal] = await Promise.all([
    layoutDiagram(diagram, locale, VARIANTS.horizontal),
    layoutDiagram(diagram, locale, VARIANTS.vertical),
    layoutDiagram(current, locale, VARIANTS.print),
    retiredIn(diagram, last).size > 0
      ? layoutDiagram(current, locale, VARIANTS.verticalFinal)
      : undefined,
  ]);
  return { horizontal, vertical, print, ...(verticalFinal && { verticalFinal }) };
}

/** The layouts for a page. Fails the build if the text of any of them would be too small. */
export async function legibleVariants(diagram: Diagram, locale: Locale): Promise<DiagramLayouts> {
  const layouts = await layoutVariants(diagram, locale);
  for (const [variant, layout] of Object.entries(layouts)) {
    if (fits(layout, VARIANTS[variant as Variant])) continue;
    // Build logs are public: sizes only, no content.
    throw new Error(`Diagram too big to read: ${variant} (${locale}), ${layout.width} x ${layout.height} px`);
  }
  return layouts;
}
