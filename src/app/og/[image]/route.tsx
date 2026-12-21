import { getTranslations } from "next-intl/server";
import { ImageResponse } from "next/og";
import { OG_COLORS, OG_SIZE } from "@/config/og";
import { routing } from "@/i18n/routing";

// Drawn in the build, one per language: /og/es.png and /og/en.png.
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ image: `${locale}.png` }));

export async function GET(_request: Request, { params }: RouteContext<"/og/[image]">) {
  const { image } = await params;
  const locale = routing.locales.find((item) => image === `${item}.png`);
  if (!locale) return new Response(null, { status: 404 });
  const t = await getTranslations({ locale });
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 80,
          background: OG_COLORS.bg,
          color: OG_COLORS.text,
          borderLeft: `24px solid ${OG_COLORS.accent}`,
        }}
      >
        <div style={{ fontSize: 36, color: OG_COLORS.muted }}>{t("Site.name")}</div>
        <div style={{ fontSize: 72, lineHeight: 1.1 }}>{t("Home.headline")}</div>
      </div>
    ),
    OG_SIZE,
  );
}
