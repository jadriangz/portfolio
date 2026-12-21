import type { Diagram } from "@/lib/content";
import { LINE_HEIGHT, type DiagramLayout, type Point, type TextBox } from "@/lib/diagram";

const ARROW = 4;
/** Colors of the ramp in globals.css: a diagram with more layers starts over. */
const LAYER_COLORS = 4;

/** Orthogonal lines only, so each point needs a single coordinate. */
const line = ([first, ...rest]: Point[]) => {
  let { x, y } = first;
  return rest.reduce((path, point) => {
    const step = point.x === x ? `V${point.y}` : point.y === y ? `H${point.x}` : `L${point.x} ${point.y}`;
    ({ x, y } = point);
    return path + step;
  }, `M${x} ${y}`);
};

/** Open arrowhead at `tip`, drawn in the same path: markers cannot follow the line color. */
function arrow(tip: Point, from: Point): string {
  const [dx, dy] = [Math.sign(tip.x - from.x) * ARROW, Math.sign(tip.y - from.y) * ARROW];
  return dx === 0
    ? `M${tip.x - ARROW} ${tip.y - dy}l${ARROW} ${dy}l${ARROW} ${-dy}`
    : `M${tip.x - dx} ${tip.y - ARROW}l${dx} ${ARROW}l${-dx} ${ARROW}`;
}

function flowPath(points: Point[], both: boolean): string {
  const ends = [arrow(points.at(-1)!, points.at(-2)!), ...(both ? [arrow(points[0], points[1])] : [])];
  return line(points) + ends.join("");
}

function Lines({ box, centered }: { box: TextBox; centered?: boolean }) {
  const x = centered ? box.x + box.width / 2 : box.x;
  const top = box.y + (centered ? (box.height - box.lines.length * LINE_HEIGHT) / 2 : 0);
  return box.lines.map((text, i) => (
    <tspan key={i} x={x} y={top + i * LINE_HEIGHT + 11}>
      {/* The space keeps words apart for screen readers. */}
      {i < box.lines.length - 1 ? `${text} ` : text}
    </tspan>
  ));
}

/** Layer under the center of a label, so its background matches. */
function layerClass({ layers }: DiagramLayout, { x, y, width, height }: TextBox): string {
  const [cx, cy] = [x + width / 2, y + height / 2];
  const under = layers.find(
    (box) => cx >= box.x && cx <= box.x + box.width && cy >= box.y && cy <= box.y + box.height,
  );
  return under ? ` dg-${under.layer % LAYER_COLORS}` : "";
}

interface DiagramSvgProps {
  diagram: Diagram;
  layout: DiagramLayout;
  /** Id of the element with the text alternative. */
  labelledBy: string;
  /** Nodes and flows the stage leaves out. */
  retired: ReadonlySet<string>;
  className?: string;
  /** Most it can grow over its natural size. */
  maxScale?: number;
}

/** Plain markup: the island only adds classes and makes the nodes operable. */
export function DiagramSvg({
  diagram,
  layout,
  labelledBy,
  retired,
  className = "",
  maxScale = 1.3,
}: DiagramSvgProps) {
  const flows = new Map(diagram.flujos.map((flow) => [flow.id, flow]));
  const nodes = new Map(diagram.nodos.map((node) => [node.id, node]));
  const state = (id: string, estado?: "retiro") =>
    (estado ? " is-retiring" : "") + (retired.has(id) ? " is-off" : "");
  const { width, height } = layout;
  return (
    <svg
      role="img"
      aria-labelledby={labelledBy}
      viewBox={`0 0 ${width} ${height}`}
      className={`dg ${className}`.trim()}
      style={{ maxWidth: Math.round(width * maxScale) }}
    >
      {layout.layers.map(({ id, layer, x, y, width, height }) => (
        <rect key={id} className={`dg-layer dg-${layer % LAYER_COLORS}`} {...{ x, y, width, height }} rx="6" />
      ))}
      {layout.flows.map(({ id, points }) => (
        <path
          key={id}
          data-flow={id}
          className={`dg-flow${state(id, flows.get(id)!.estado)}`}
          d={flowPath(points, flows.get(id)!.bidireccional)}
        />
      ))}
      {layout.layers.map(({ id, layer, title }) => (
        <text key={id} className={`dg-title dg-${layer % LAYER_COLORS}`}>
          <Lines box={title} />
        </text>
      ))}
      {layout.flows.map(
        ({ id, label }) =>
          label && (
            <g key={id} className={`dg-label${layerClass(layout, label)}`}>
              <rect x={label.x} y={label.y} width={label.width} height={label.height} />
              <text>
                <Lines box={label} centered />
              </text>
            </g>
          ),
      )}
      {layout.nodes.map((node) => (
        <g key={node.id} data-node={node.id} className={`dg-node${state(node.id, nodes.get(node.id)!.estado)}`}>
          <rect x={node.x} y={node.y} width={node.width} height={node.height} rx="5" />
          <text>
            <Lines box={node} centered />
          </text>
        </g>
      ))}
    </svg>
  );
}
