import ELK, { type ElkNode } from "elkjs/lib/elk.bundled.js";
import type { Diagram, Locale } from "@/lib/content";
import { measure, wrapText } from "./text";

// Runs only in the build (ADR-4): the client never computes a position.

export interface Point {
  x: number;
  y: number;
}

export interface Box extends Point {
  width: number;
  height: number;
}

export interface TextBox extends Box {
  lines: string[];
}

export interface LayoutNode extends TextBox {
  id: string;
  /** Position of its layer in the diagram, for the color. */
  layer: number;
}

export interface LayoutFlow {
  id: string;
  points: Point[];
  label?: TextBox;
}

export interface LayoutLayer extends Box {
  id: string;
  layer: number;
  title: TextBox;
}

export interface DiagramLayout {
  width: number;
  height: number;
  layers: LayoutLayer[];
  nodes: LayoutNode[];
  flows: LayoutFlow[];
}

export interface Attempt {
  /** Most nodes side by side in a row (stacked, in a horizontal drawing). */
  perRow: number;
  /** SIMPLE gives the narrowest drawing; NETWORK_SIMPLEX, the straightest flows. */
  placement: "SIMPLE" | "NETWORK_SIMPLEX";
}

export interface LayoutOptions {
  direction: "RIGHT" | "DOWN";
  /** Widest drawing that keeps the text at its size, in px. */
  maxWidth: number;
  /** Tallest one, on paper. */
  maxHeight?: number;
  nodeWidth: number;
  /** Tried in order: the first one that fits stays, or else the narrowest. */
  attempts: readonly Attempt[];
  /** Chosen for few crossings and bends in the real diagram. */
  seed: number;
  flowLabels: boolean;
}

export const FONT_SIZE = 12;
export const LINE_HEIGHT = 15;
const PADDING = 6;
/** Margin of a layer around its boxes: less than half of `nodeNodeBetweenLayers`. */
const BAND_GAP = 6;
const LABEL_WIDTH = 96;

// Fixed, seed included: two builds must give the same drawing. Left out on purpose:
// `mergeEdges`, which joins unrelated flows in one line, and `postCompaction`, which fails
// when flows have labels.
const ELK_OPTIONS: Record<string, string> = {
  "elk.algorithm": "layered",
  "elk.partitioning.activate": "true",
  // ELK ignores the layers between parts of the diagram that are not connected.
  "elk.separateConnectedComponents": "false",
  "elk.edgeRouting": "ORTHOGONAL",
  "elk.layered.layering.strategy": "COFFMAN_GRAHAM",
  "elk.layered.thoroughness": "30",
  "elk.padding": "[top=0,left=0,bottom=0,right=0]",
  "elk.spacing.nodeNode": "10",
  "elk.spacing.edgeNode": "6",
  "elk.spacing.edgeEdge": "5",
  "elk.layered.spacing.nodeNodeBetweenLayers": "14",
  "elk.layered.spacing.edgeNodeBetweenLayers": "7",
  "elk.layered.spacing.edgeEdgeBetweenLayers": "5",
};

const elk = new ELK();

/** Beyond these limits the drawing shrinks, and its text with it. */
export const fits = (
  { width, height }: { width: number; height: number },
  { maxWidth, maxHeight = Infinity }: LayoutOptions,
) => width <= maxWidth && height <= maxHeight;

const round = (value: number) => Math.round(value * 10) / 10;

function toGraph(diagram: Diagram, locale: Locale, options: LayoutOptions, attempt: Attempt) {
  const inner = options.nodeWidth - 2 * PADDING;
  const nodeLines = new Map(
    diagram.nodos.map(({ id, etiqueta }) => [id, wrapText(etiqueta[locale], inner, FONT_SIZE)]),
  );
  const flowLines = new Map(
    diagram.flujos.flatMap(({ id, etiqueta }) =>
      options.flowLabels && etiqueta
        ? [[id, wrapText(etiqueta[locale], LABEL_WIDTH, FONT_SIZE)] as const]
        : [],
    ),
  );
  // The same size for all, so rows align.
  const sizes = [...nodeLines.values()].map((lines) => measure(lines, FONT_SIZE, LINE_HEIGHT));
  const width = Math.max(options.nodeWidth, ...sizes.map((size) => size.width + 2 * PADDING));
  const height = Math.max(...sizes.map((size) => size.height)) + 2 * PADDING;
  const partition = new Map(diagram.capas.map(({ id }, i) => [id, String(i)]));

  const graph: ElkNode = {
    id: "root",
    layoutOptions: {
      ...ELK_OPTIONS,
      "elk.layered.nodePlacement.strategy": attempt.placement,
      "elk.direction": options.direction,
      "elk.randomSeed": String(options.seed),
      "elk.layered.layering.coffmanGraham.layerBound": String(attempt.perRow),
    },
    children: diagram.nodos.map(({ id, capa }) => ({
      id,
      width,
      height,
      layoutOptions: { "elk.partitioning.partition": partition.get(capa)! },
    })),
    edges: diagram.flujos.map(({ id, de, a }) => {
      const lines = flowLines.get(id);
      return {
        id,
        sources: [de],
        targets: [a],
        labels: lines
          ? [{
              text: lines.join(" "),
              ...measure(lines, FONT_SIZE, LINE_HEIGHT),
              // On its own flow, not beside it.
              layoutOptions: { "elk.edgeLabels.inline": "true" },
            }]
          : [],
      };
    }),
  };
  return { graph, nodeLines, flowLines };
}

/**
 * Opens a gap before each layer for its title, moving everything after it. Vertical drawings
 * need it above every layer; horizontal ones, only once above all of them.
 */
function placeLayers(diagram: Diagram, locale: Locale, vertical: boolean, drawing: DiagramLayout) {
  const { nodes, flows } = drawing;
  const axis = vertical ? "y" : "x";
  const side = vertical ? "height" : "width";
  const spans = diagram.capas.map(({ id, etiqueta }, layer) => {
    const own = nodes.filter((node) => node.layer === layer);
    const start = Math.min(...own.map((node) => node[axis])) - BAND_GAP;
    const end = Math.max(...own.map((node) => node[axis] + node[side])) + BAND_GAP;
    const width = (vertical ? drawing.width + 2 * BAND_GAP : end - start) - 2 * PADDING;
    const lines = wrapText(etiqueta[locale], width, FONT_SIZE);
    return { id, layer, start, end, lines, ...measure(lines, FONT_SIZE, LINE_HEIGHT) };
  });
  const titleHeight = Math.max(...spans.map(({ height }) => height)) + PADDING;

  const shift = ({ y }: Point) =>
    BAND_GAP + titleHeight * (vertical ? spans.filter(({ start }) => start <= y).length : 1);
  const move = <T extends Point>(item: T): T => ({
    ...item,
    x: round(item.x + BAND_GAP),
    y: round(item.y + shift(item)),
  });

  const height = round(
    drawing.height + 2 * BAND_GAP + titleHeight * (vertical ? spans.length : 1),
  );
  const width = round(drawing.width + 2 * BAND_GAP);
  const layers = spans.map(({ id, layer, start, end, lines, width: w, height: h }): LayoutLayer => {
    const box: Box = vertical
      ? { x: 0, y: round(start + BAND_GAP + titleHeight * layer), width, height: round(end - start + titleHeight) }
      : { x: round(start + BAND_GAP), y: 0, width: round(end - start), height };
    const title = { x: box.x + PADDING, y: box.y + PADDING, width: w, height: h, lines };
    return { id, layer, ...box, title };
  });
  return {
    width,
    height,
    layers,
    nodes: nodes.map(move),
    flows: flows.map((flow) => ({
      ...flow,
      points: flow.points.map(move),
      ...(flow.label && { label: move(flow.label) }),
    })),
  };
}

/** Positions of a diagram. */
export async function layoutDiagram(
  diagram: Diagram,
  locale: Locale,
  options: LayoutOptions,
): Promise<DiagramLayout> {
  const layerOf = new Map(diagram.capas.map(({ id }, i) => [id, i]));
  let best: DiagramLayout | undefined;
  for (const attempt of options.attempts) {
    const { graph, nodeLines, flowLines } = toGraph(diagram, locale, options, attempt);
    const placed = await elk.layout(graph);
    const boxes = new Map(placed.children!.map((node) => [node.id, node]));
    const drawing: DiagramLayout = {
      width: placed.width!,
      height: placed.height!,
      layers: [],
      nodes: diagram.nodos.map(({ id, capa }) => {
        const { x, y, width, height } = boxes.get(id)!;
        const layer = layerOf.get(capa)!;
        return { id, layer, x: x!, y: y!, width: width!, height: height!, lines: nodeLines.get(id)! };
      }),
      flows: placed.edges!.map(({ id, sections, labels }) => {
        const [{ startPoint, bendPoints = [], endPoint }] = sections!;
        const label = labels?.[0];
        const lines = flowLines.get(id);
        return {
          id,
          points: [startPoint, ...bendPoints, endPoint].map(({ x, y }) => ({ x, y })),
          ...(label && lines && {
            label: { x: label.x!, y: label.y!, width: label.width!, height: label.height!, lines },
          }),
        };
      }),
    };
    const result = placeLayers(diagram, locale, options.direction === "DOWN", drawing);
    if (fits(result, options)) return result;
    if (!best || result.width < best.width) best = result;
  }
  return best!;
}
