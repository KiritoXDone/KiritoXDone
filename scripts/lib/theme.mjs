// Shared typography and grayscale surfaces for the profile and detailed charts.

export const CANVAS_W = 840;
export const GUTTER = 12;
export const RADIUS = 24;

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', 'Helvetica Neue', 'Segoe UI', system-ui, sans-serif";
export const FONT_MONO =
  "ui-monospace, 'SF Mono', 'JetBrains Mono', 'Menlo', 'Consolas', monospace";

export const THEMES = {
  light: {
    name: "light",
    surface: "#f8f8f9",
    surfaceBorder: "#e0e0e7",
    wellBg: "#ffffff",
    wellAlt: "#e6e6ec",
    wellBorder: "#e2e2e9",
    divider: "#dcdce4",
    inkPrimary: "#18181b",
    inkSecondary: "#55555e",
    inkTertiary: "#64646c",
    accent: "#202024",
    accentMid: "#8d8d96",
    accentSoftBg: "#e8e8eb",
    accentSoftText: "#29292d",
    ringTrack: "#d5d5de",
    barTrack: "#e2e2ea",
    ruler: "#18181b",
  },
  dark: {
    name: "dark",
    surface: "#161619",
    surfaceBorder: "#303037",
    wellBg: "#111115",
    wellAlt: "#202028",
    wellBorder: "#272731",
    divider: "#262630",
    inkPrimary: "#eeeeef",
    inkSecondary: "#aaaab2",
    inkTertiary: "#9999a1",
    accent: "#f4f4f5",
    accentMid: "#85858f",
    accentSoftBg: "#2c2c31",
    accentSoftText: "#e4e4e7",
    ringTrack: "#2c2c38",
    barTrack: "#22222c",
    ruler: "#dcdce6",
  },
};

export function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Matte Stitch Bento surface: flat tonal slab with ultra-clean 1px hairline rim, zero glossy gradients.
 */
export function stitchCard({ x, y, w, h, r = RADIUS, t }) {
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" fill="${t.surface}" stroke="${t.surfaceBorder}" stroke-width="1"/>`;
}

/**
 * Stitch signature circular progress / dashed loop icon badge (top-left of every card).
 */
export function stitchRingIcon({
  cx,
  cy,
  r = 21,
  progress = 0.72,
  dashed = false,
  t,
  innerSvg = "",
}) {
  const circ = 2 * Math.PI * r;
  if (dashed) {
    return `
      <g transform="translate(${cx}, ${cy})">
        <circle r="${r}" stroke="${t.accent}" stroke-width="2.4" stroke-dasharray="6.8 5.4" stroke-linecap="round"/>
        ${innerSvg}
      </g>`;
  }
  const clamped = Math.max(0.08, Math.min(0.99, progress));
  const dash = +(circ * clamped).toFixed(1);
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle r="${r}" stroke="${t.ringTrack}" stroke-width="2.4"/>
      <circle r="${r}" stroke="${t.accent}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-110)"/>
      ${innerSvg}
    </g>`;
}

/**
 * Proportional width estimator for SF Pro / Inter / Segoe UI labels (used for inline pill flow).
 */
export function measureSansWidth(text, fontSize = 12) {
  let units = 0;
  for (const ch of String(text ?? "")) {
    if ("ilI1tjfr.,:;!'| ".includes(ch)) {
      units += 0.34;
    } else if ("-()[]/".includes(ch)) {
      units += 0.42;
    } else if ("mwMW@%".includes(ch)) {
      units += 0.84;
    } else if (/[0-9]/.test(ch)) {
      units += 0.61;
    } else if (/[A-Z]/.test(ch)) {
      units += 0.68;
    } else {
      units += 0.54;
    }
  }
  return Math.round(units * fontSize);
}

/**
 * Stitch inline entity pill (mirrors "Gemini 4 Carbon" / "CodeMender" pills in prose).
 */
export function stitchInlinePill({ x, y, text, t, fontSize = 11.5, h = 21, padX = 16 }) {
  const w = Math.max(34, measureSansWidth(text, fontSize) + padX);
  const r = +(h / 2).toFixed(1);
  const textY = +(y + h * 0.69).toFixed(1);
  const svg = `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${t.accentSoftBg}"/>
    <text x="${(x + w / 2).toFixed(1)}" y="${textY}" text-anchor="middle" font-family="${FONT_SANS}" font-size="${fontSize}" font-weight="500" fill="${t.accentSoftText}">${esc(text)}</text>`;
  return { svg, w };
}

/**
 * Renders a horizontal flow line mixing plain prose runs and Stitch inline indigo pills.
 */
export function stitchProseLine({ x, y, items, t, fontSize = 12.5, pillFontSize = 11.5 }) {
  let curX = x;
  const parts = [];
  const pillH = 21;
  const pillY = +(y - 14.5).toFixed(1);

  for (const item of items) {
    if (item.pill) {
      const { svg, w } = stitchInlinePill({
        x: Math.round(curX),
        y: pillY,
        text: item.pill,
        t,
        fontSize: pillFontSize,
        h: pillH,
        padX: 16,
      });
      parts.push(svg);
      curX += w + (item.gapAfter ?? 5);
    } else if (item.text) {
      parts.push(
        `<text x="${curX.toFixed(1)}" y="${y}" font-family="${FONT_SANS}" font-size="${fontSize}" font-weight="400" fill="${t.inkSecondary}">${esc(item.text)}</text>`
      );
      curX += measureSansWidth(item.text, fontSize) + (item.gapAfter ?? 5);
    }
  }
  return parts.join("");
}

/**
 * Compact uppercase monospace KPI block (mirrors Stitch's "4 KNOWN VULNERABILITIES" lockup).
 */
export function stitchKpiLockup({
  x,
  y,
  value,
  line1,
  line2,
  t,
  valueSize = 28,
  gap = 10,
}) {
  const valW = measureSansWidth(value, valueSize);
  const labelX = +(x + valW + gap).toFixed(1);
  return `
    <text x="${x}" y="${y}" font-family="${FONT_SANS}" font-size="${valueSize}" font-weight="500" letter-spacing="-0.9" fill="${t.inkPrimary}">${esc(value)}</text>
    <text x="${labelX}" y="${y - 11.5}" font-family="${FONT_MONO}" font-size="9.2" font-weight="500" letter-spacing="0.5" fill="${t.inkPrimary}">${esc(line1)}</text>
    <text x="${labelX}" y="${y - 0.5}" font-family="${FONT_MONO}" font-size="9.2" font-weight="500" letter-spacing="0.5" fill="${t.inkSecondary}">${esc(line2)}</text>`;
}
