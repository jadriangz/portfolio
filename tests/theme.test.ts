import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OG_COLORS } from "@/config/og";

const css = readFileSync("src/app/globals.css", "utf8");

function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value]),
  );
}

const themes = { light: tokens(":root"), dark: tokens(':root[data-theme="dark"]') };

/** WCAG 2 relative luminance. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("theme colors (ADR-5)", () => {
  it("defines the same tokens in both themes", () => {
    expect(Object.keys(themes.light).length).toBeGreaterThan(0);
    expect(Object.keys(themes.dark)).toEqual(Object.keys(themes.light));
  });

  describe.each(Object.entries(themes))("%s", (_name, theme) => {
    it.each([
      ["text", "bg", 4.5],
      ["text", "surface", 4.5],
      ["muted", "bg", 4.5],
      ["muted", "surface", 4.5],
      ["accent", "bg", 4.5],
      ["accent", "surface", 4.5],
      ["on-accent", "accent", 4.5],
      ["on-notice", "notice", 4.5],
      ["control", "bg", 3],
      ["control", "surface", 3],
      // Diagrams: texts, lines and boxes over the color of each layer.
      ...["layer-1", "layer-2", "layer-3", "layer-4"].flatMap((layer): [string, string, number][] => [
        ["muted", layer, 4.5],
        ["accent", layer, 4.5],
        ["control", layer, 3],
      ]),
    ])("%s on %s reaches %s:1", (front, back, minimum) => {
      expect(contrast(theme[front], theme[back])).toBeGreaterThanOrEqual(minimum);
    });
  });

  it.each(Object.entries(themes))("%s: foreign flows almost fade, chosen ones stand out", (_name, theme) => {
    for (const layer of ["bg", "layer-1", "layer-2", "layer-3", "layer-4"]) {
      expect(contrast(theme.border, theme[layer])).toBeLessThanOrEqual(1.6);
    }
    expect(contrast(theme.accent, theme.border)).toBeGreaterThanOrEqual(4);
  });

  it("draws the Open Graph image with the light tokens", () => {
    expect(themes.light).toMatchObject(OG_COLORS);
  });

  it("has no fixed colors outside the tokens", () => {
    const fixed = /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch|oklab|lab|lch)a?\(/i;
    const files = globSync("src/{app,components,lib/diagram}/**/*.{ts,tsx}");
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => fixed.test(readFileSync(file, "utf8")))).toEqual([]);
    expect(css.slice(css.indexOf("@theme"))).not.toMatch(fixed);
  });
});
