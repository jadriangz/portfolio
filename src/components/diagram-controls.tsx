"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode, type UIEvent } from "react";
import type { DiagramText } from "@/lib/diagram/describe";

export interface DiagramLabels {
  title: string;
  stage: string;
  route: string;
  hint: string;
  steps: string;
  flows: string;
  show: string;
  hide: string;
  close: string;
  off: string;
  noRoute: string;
  list: string;
  systems: string;
  routes: string;
  stages: string;
  unused: string;
  unusedList: string;
}

interface Props {
  text: DiagramText;
  labels: DiagramLabels;
  /** There is a drawing of the final stage for phones. */
  hasFinal: boolean;
  /** The drawings, rendered in the build. */
  children: ReactNode;
}

type Selection = { kind: "route" | "system"; id: string } | null;

const ENTER = ["Enter", " "];

/**
 * On a phone each row of chips scrolls on its own: this leaves one between its neighbors. Not
 * `scrollIntoView`, which would also move the page.
 */
function center(chip: Element) {
  const row = chip.parentElement!;
  const [inner, outer] = [chip.getBoundingClientRect(), row.getBoundingClientRect()];
  row.scrollLeft += inner.left + inner.width / 2 - (outer.left + outer.width / 2);
}

const chipRow = {
  className: "diagram-chips",
  // Only from the keyboard: moving a chip under the pointer would lose the click.
  onFocus: ({ target }: FocusEvent) => {
    if (target.matches(":focus-visible")) center(target);
  },
  onScroll: ({ currentTarget }: UIEvent) =>
    currentTarget.classList.toggle("is-scrolled", currentTarget.scrollLeft > 0),
};

/**
 * The only client code of a diagram: it switches classes and shows texts, and never computes a
 * position. Without JavaScript the drawing of the final stage and the list are already there.
 */
export function DiagramControls({ text, labels, hasFinal, children }: Props) {
  const last = text.stages.length - 1;
  const [stageIndex, setStageIndex] = useState(last);
  const [route, setRoute] = useState<string | null>(null);
  const [system, setSystem] = useState<string | null>(null);
  /** Only matters on a phone, where the panel opens as a bar. */
  const [expanded, setExpanded] = useState(false);
  const drawings = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | SVGElement | null>(null);
  const controls = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stageButton = useRef<HTMLButtonElement>(null);

  const systems = new Map(text.layers.flatMap((layer) => layer.systems).map((item) => [item.id, item]));
  const stage = text.stages.at(stageIndex);
  const currentRoute = text.routes.find(({ id }) => id === route);
  const isOff = (id: string) => stage?.retired.includes(id) ?? false;

  useEffect(() => {
    const off = new Set(stage?.retired);
    const on = new Set(currentRoute?.parts.filter((id) => !off.has(id)));
    const names = new Map(text.layers.flatMap((layer) => layer.systems).map(({ id, name }) => [id, name]));
    for (const svg of drawings.current!.querySelectorAll("svg")) {
      // An image has no operable parts: from here on it is a group of buttons.
      svg.setAttribute("role", "group");
      svg.removeAttribute("aria-labelledby");
      svg.setAttribute("aria-label", labels.title);
      for (const part of svg.querySelectorAll<SVGElement>("[data-node], [data-flow]")) {
        const { node, flow } = part.dataset;
        const id = (node ?? flow)!;
        part.classList.toggle("is-off", off.has(id));
        part.classList.toggle("is-on", on.has(id));
        if (!node) continue;
        part.classList.toggle("is-picked", node === system);
        part.setAttribute("role", "button");
        part.setAttribute("tabindex", "0");
        part.setAttribute("aria-pressed", String(node === system));
        part.setAttribute("aria-label", names.get(node)! + (off.has(node) ? ` (${labels.off})` : ""));
      }
    }
  }, [text, labels, stage, currentRoute, system]);

  useEffect(() => {
    controls.current!.querySelectorAll('[aria-pressed="true"]').forEach(center);
  }, [stageIndex, route]);

  function select(next: Selection, from: HTMLElement | SVGElement) {
    trigger.current = from;
    setSystem(next?.kind === "system" ? next.id : null);
    if (next?.kind === "route") setRoute(next.id);
  }

  /** The buttons of the panel disappear with it: from anywhere else, the focus stays. */
  function clear() {
    if (panel.current!.contains(document.activeElement)) focusTrigger();
    setExpanded(false);
    setRoute(null);
    setSystem(null);
  }

  /** The system may be in a drawing that the stage or the width hid: its twin is the one in view. */
  function focusTrigger() {
    const node = trigger.current?.dataset.node;
    const options = node
      ? [...drawings.current!.querySelectorAll<SVGElement>(`[data-node="${node}"]`)]
      : [trigger.current];
    const visible = options.find((option) => option?.getClientRects().length);
    (visible ?? stageButton.current)?.focus();
  }

  function pick(event: MouseEvent | KeyboardEvent) {
    const node = (event.target as Element).closest<SVGElement>("[data-node]");
    if (!node) return;
    event.preventDefault();
    // A key held down would switch the selection on and off.
    if ("repeat" in event && event.repeat) return;
    const id = node.dataset.node!;
    select(id === system ? null : { kind: "system", id }, node);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && (route || system)) {
      event.preventDefault();
      clear();
    }
  }

  const name = (id: string) => systems.get(id)!.name;
  const flowText = ({ from, to, both, label }: DiagramText["flows"][number]) =>
    `${name(from)} ${both ? "↔" : "→"} ${name(to)}${label ? `: ${label}` : ""}`;
  const flowList = (belongs: (flow: DiagramText["flows"][number]) => boolean) => {
    const flows = text.flows.filter((flow) => !isOff(flow.id) && belongs(flow));
    return flows.length > 0 && (
      <>
        <p className="mt-2 font-semibold">{labels.flows}</p>
        <ul>{flows.map((flow) => <li key={flow.id}>{flowText(flow)}</li>)}</ul>
      </>
    );
  };

  const picked = system ? systems.get(system) : undefined;
  const title = (picked ?? currentRoute)?.name;
  const note = picked
    ? isOff(picked.id) && labels.unused
    : currentRoute &&
      text.flows.every(({ id }) => isOff(id) || !currentRoute.parts.includes(id)) &&
      labels.noRoute;
  return (
    <div
      onKeyDown={onKeyDown}
      className={[
        "diagram",
        hasFinal && stageIndex === last && "is-final",
        currentRoute && "has-route",
      ].filter(Boolean).join(" ")}
    >
      <div ref={controls} className="diagram-controls">
        {text.stages.length > 0 && (
          <fieldset>
            <legend>{labels.stage}</legend>
            <div {...chipRow}>
              {text.stages.map(({ id, name }, i) => (
                <button
                  key={id}
                  ref={i === stageIndex ? stageButton : undefined}
                  type="button"
                  aria-pressed={i === stageIndex}
                  onClick={() => setStageIndex(i)}
                >
                  {name}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="mt-2 text-muted">{stage?.detail}</p>
          </fieldset>
        )}
        {text.routes.length > 0 && (
          <fieldset>
            <legend>{labels.route}</legend>
            <div {...chipRow}>
              {text.routes.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === route}
                  onClick={(event) =>
                    id === route ? clear() : select({ kind: "route", id }, event.currentTarget)
                  }
                >
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <div
        ref={drawings}
        onClick={pick}
        onKeyDown={(event) => {
          if (ENTER.includes(event.key)) pick(event);
        }}
      >
        {children}
      </div>

      <div
        ref={panel}
        className={["diagram-panel", title && "is-open", expanded && "is-expanded"].filter(Boolean).join(" ")}
      >
        <div className="diagram-bar">
          <div aria-live="polite" className="min-w-0 grow">
            {title ? <p className="font-semibold">{title}</p> : <p className="text-muted">{labels.hint}</p>}
            {note && <p className="text-muted">{note}</p>}
          </div>
          {title && (
            <>
              <button type="button" className="diagram-more" onClick={() => setExpanded(!expanded)}>
                {expanded ? labels.hide : labels.show}
              </button>
              <button type="button" onClick={clear} aria-label={labels.close}>
                <span aria-hidden="true">✕</span>
              </button>
            </>
          )}
        </div>
        {title && (
          <div aria-live="polite" className="diagram-detail">
            {picked ? (
              <>
                <p>{picked.detail}</p>
                {flowList(({ from, to }) => from === picked.id || to === picked.id)}
              </>
            ) : currentRoute && (
              <>
                <ol aria-label={labels.steps}>
                  {currentRoute.steps.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
                {flowList(({ id, label }) => Boolean(label) && currentRoute.parts.includes(id))}
              </>
            )}
          </div>
        )}
      </div>

      <details className="diagram-list">
        <summary>{labels.list}</summary>
        <h4>{labels.systems}</h4>
        {text.layers.map((layer) => (
          <div key={layer.id}>
            <p className="font-semibold">{layer.name}</p>
            <ul>
              {layer.systems.map(({ id, name, detail }) => <li key={id}>{name}: {detail}</li>)}
            </ul>
          </div>
        ))}
        <h4>{labels.flows}</h4>
        <ul>{text.flows.map((flow) => <li key={flow.id}>{flowText(flow)}</li>)}</ul>
        {text.routes.length > 0 && <h4>{labels.routes}</h4>}
        {text.routes.map(({ id, name, steps }) => (
          <div key={id}>
            <p className="font-semibold">{name}</p>
            <ol>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
          </div>
        ))}
        {text.stages.length > 0 && <h4>{labels.stages}</h4>}
        <ul>
          {text.stages.map(({ id, name: title, detail, retired }) => {
            const gone = new Set(retired);
            const off = [
              ...text.layers.flatMap((layer) => layer.systems).filter((item) => gone.has(item.id)).map((item) => item.name),
              // The flows of a retired system go with it: only the others are named.
              ...text.flows
                .filter((flow) => gone.has(flow.id) && !gone.has(flow.from) && !gone.has(flow.to))
                .map((flow) => `${name(flow.from)} ${flow.both ? "↔" : "→"} ${name(flow.to)}`),
            ];
            return (
              <li key={id}>
                {title}: {detail}
                {off.length > 0 && ` ${labels.unusedList}: ${off.join(", ")}.`}
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}
