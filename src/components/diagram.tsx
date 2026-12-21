import { cache } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { caseUrl } from "@/config/site";
import type { Diagram } from "@/lib/content";
import { altText, describeDiagram, finalStage, legibleVariants, retiredIn } from "@/lib/diagram";
import { DiagramControls } from "./diagram-controls";
import { DiagramSvg } from "./diagram-svg";

const ALT_ID = "diagram-alt";
const PRINT_ID = "diagram-print";
/** Half an A4 sheet, in px. */
const HALF_SHEET = 516;

/** Screen and paper share the layouts of a page. */
const getLayouts = cache(legibleVariants);

/** The interactive diagram of a case (RF11), in the language of the page. */
export async function DiagramFigure({ diagram }: { diagram: Diagram }) {
  const locale = await getLocale();
  const t = await getTranslations("Diagram");
  const { horizontal, vertical, verticalFinal } = await getLayouts(diagram, locale);
  const stage = finalStage(diagram);
  const shared = { diagram, labelledBy: ALT_ID, retired: retiredIn(diagram, stage) };
  const labels = {
    title: t("title"),
    stage: t("stage"),
    route: t("route"),
    hint: t("hint"),
    steps: t("steps"),
    flows: t("flows"),
    show: t("show"),
    hide: t("hide"),
    close: t("close"),
    off: t("off"),
    unused: t("unused"),
    unusedList: t("unusedList"),
    noRoute: t("noRoute"),
    list: t("list"),
    systems: t("systems"),
    routes: t("routes"),
    stages: t("stages"),
  };
  const retiring = [...diagram.nodos, ...diagram.flujos].some(({ estado }) => estado);
  return (
    <figure lang={locale} className="mt-8 print:hidden">
      <figcaption>
        <h3 className="text-lg">{t("title")}</h3>
        <p id={ALT_ID} className="sr-only">
          {t("title")}
          {stage && ` (${stage.etiqueta[locale]})`}. {altText(diagram, locale)}
        </p>
      </figcaption>
      <DiagramControls text={describeDiagram(diagram, locale)} labels={labels} hasFinal={Boolean(verticalFinal)}>
        <DiagramSvg {...shared} layout={horizontal} className="dg-horizontal" />
        <DiagramSvg {...shared} layout={vertical} className="dg-vertical" />
        {verticalFinal && <DiagramSvg {...shared} layout={verticalFinal} className="dg-vertical-final" />}
        <ul className="diagram-legend">
          <li className="key-flow">{t("flow")}</li>
          {retiring && <li className="key-retiring">{t("retiring")}</li>}
          {diagram.etapas.length > 0 && <li className="key-off">{t("offLegend")}</li>}
        </ul>
      </DiagramControls>
    </figure>
  );
}

/**
 * Only on paper, at the end of the case (Enmienda 3): the final stage, without controls. It
 * takes the free space of the last sheet if it fits there, or else a sheet of its own.
 */
export async function DiagramPrint({ diagram, slug }: { diagram: Diagram; slug: string }) {
  const locale = await getLocale();
  const t = await getTranslations("Diagram");
  const { print } = await getLayouts(diagram, locale);
  const stage = finalStage(diagram);
  const url = caseUrl(locale, slug);
  return (
    <figure lang={locale} className="diagram-print">
      <h2 id={PRINT_ID} className="text-lg">
        {t("title")}
      </h2>
      {stage && (
        <p>
          {t("stage")}: {stage.etiqueta[locale]}. {stage.detalle[locale]}
        </p>
      )}
      <DiagramSvg
        diagram={diagram}
        layout={print}
        labelledBy={PRINT_ID}
        retired={new Set()}
        className="dg-print"
        // A tall one gets its own sheet anyway: there it grows to the full width.
        maxScale={print.height > HALF_SHEET ? 1.3 : 1}
      />
      {url && (
        <figcaption>
          {t("interactive")}: <a href={url}>{url}</a>
        </figcaption>
      )}
    </figure>
  );
}
