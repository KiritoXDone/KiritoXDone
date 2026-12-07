/**
 * Apple Cupertino Dual-Theme Design Token System (840px Master Grid, rx=22 Bento).
 *   - Light: Ceramic Porcelain & Starlight Aluminum (Apple.com light pages)
 *   - Dark:  Space Black Titanium & Apple Intelligence Optical Prism (MacBook Pro M4 / Keynote)
 */

export const CANVAS_W = 840;
export const GUTTER = 12;
export const RADIUS = 22;

export const FONT_DISPLAY =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', 'Segoe UI', system-ui, sans-serif";
export const FONT_TEXT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', 'Segoe UI', system-ui, sans-serif";

export const THEMES = {
  light: {
    name: "light",
    surfaceTop: "#f7f7f9",
    surfaceBottom: "#f2f2f5",
    surfaceSolid: "#f5f5f7",
    wellBg: "#ffffff",
    wellBorder: "#e8e8ed",
    border: "#e5e5ea",
    borderStrong: "#d2d2d7",
    divider: "#dcdce2",
    inkPrimary: "#1d1d1f",
    inkSecondary: "#6e6e73",
    inkTertiary: "#86868b",
    titleGradStart: "#1d1d1f",
    titleGradEnd: "#424245",
    accent: "#0071e3",
    accentMid: "#0a84ff",
    accentEnd: "#32ade6",
    accentIris: "#5856d6",
    accentPillBg: "#e6f1fc",
    accentPillBorder: "#cce3fa",
    neutralPillBg: "#e9e9ee",
    positive: "#1d7a36",
    positiveBg: "#e3f5e8",
    trackBg: "#e2e2e7",
    topEdgeOpacity: 0.95,
    studioBlueOpacity: 0.085,
    studioIrisOpacity: 0.055,
    ringOpacityOuter: 0.08,
    ringOpacityMid: 0.14,
    ringOpacityInner: 0.10,
    medals: [
      { bg: "#fdf2d5", border: "#f2d68d", text: "#9c6a00", star: "#d99400" },
      { bg: "#edf0f5", border: "#d4dce6", text: "#4f5b6b", star: "#d99400" },
      { bg: "#faece0", border: "#ecccb2", text: "#965322", star: "#d99400" },
    ],
    // Apple-calibrated categorical palette (System Blue, Indigo, Teal, Orange, Mint, Gray)
    modelPalette: ["#0071e3", "#5856d6", "#00a3a6", "#ff9500", "#34c759", "#8e8e93"],
  },
  dark: {
    name: "dark",
    surfaceTop: "#1a1a1d",
    surfaceBottom: "#141416",
    surfaceSolid: "#161618",
    wellBg: "#0f0f11",
    wellBorder: "#26262a",
    border: "#2c2c30",
    borderStrong: "#3a3a40",
    divider: "#2a2a2f",
    inkPrimary: "#f5f5f7",
    inkSecondary: "#a1a1a6",
    inkTertiary: "#6e6e73",
    titleGradStart: "#ffffff",
    titleGradEnd: "#c7c7cc",
    accent: "#2997ff",
    accentMid: "#40a9ff",
    accentEnd: "#64d2ff",
    accentIris: "#bf5af2",
    accentPillBg: "#112438",
    accentPillBorder: "#1d3d5e",
    neutralPillBg: "#242429",
    positive: "#30d158",
    positiveBg: "#11291a",
    trackBg: "#27272c",
    topEdgeOpacity: 0.15,
    studioBlueOpacity: 0.14,
    studioIrisOpacity: 0.09,
    ringOpacityOuter: 0.10,
    ringOpacityMid: 0.16,
    ringOpacityInner: 0.12,
    medals: [
      { bg: "#2b2412", border: "#4d3e18", text: "#ffd60a", star: "#ffd60a" },
      { bg: "#23252a", border: "#393d46", text: "#d1d5db", star: "#ffd60a" },
      { bg: "#2b1f16", border: "#4a3322", text: "#ff9f0a", star: "#ffd60a" },
    ],
    modelPalette: ["#2997ff", "#bf5af2", "#5ac8fa", "#ff9f0a", "#30d158", "#8e8e93"],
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
 * Shared machined Apple Bento Tile surface (vertical metallic gradient + top-edge specular chamfer + hairline rim).
 */
export function bentoTileDefs(id, t) {
  return `
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.surfaceTop}"/>
      <stop offset="100%" stop-color="${t.surfaceBottom}"/>
    </linearGradient>
    <linearGradient id="${id}-chamfer" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="22%" stop-color="#ffffff" stop-opacity="${t.topEdgeOpacity}"/>
      <stop offset="78%" stop-color="#ffffff" stop-opacity="${t.topEdgeOpacity}"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-title" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.titleGradStart}"/>
      <stop offset="100%" stop-color="${t.titleGradEnd}"/>
    </linearGradient>
    <linearGradient id="${id}-accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentEnd}"/>
    </linearGradient>`;
}

export function bentoTileFrame({ x, y, w, h, r = RADIUS, id, t, extraFill = "" }) {
  const clipId = `${id}-clip-${Math.round(x)}-${Math.round(y)}`;
  return `
    <defs>
      <clipPath id="${clipId}">
        <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}"/>
      </clipPath>
    </defs>
    <g clip-path="url(#${clipId})">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}-surf)"/>
      ${extraFill}
      <line x1="${x + 24}" y1="${y + 1}" x2="${x + w - 24}" y2="${y + 1}" stroke="url(#${id}-chamfer)" stroke-width="1"/>
    </g>
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" stroke="${t.border}" stroke-width="1"/>`;
}

/**
 * macOS Storage-style unified capsule spectrum bar.
 * Clips all segments inside one smooth rounded capsule with crisp straight interior seams
 * and a monotonic affine floor so tiny-share items never collapse into squished vertical dots.
 */
export function renderSpectrumBar({
  id,
  x,
  y,
  w,
  h = 8,
  items = [],
  trackBg,
  seam = 2,
  minBase = 8,
}) {
  const clipId = `${id}-bar-clip`;
  const r = +(h / 2).toFixed(1);
  if (!items.length) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${trackBg}"/>`;
  }

  const n = items.length;
  const totalSeam = Math.max(0, n - 1) * seam;
  const usableW = Math.max(0, w - totalSeam);
  const base = Math.min(minBase, usableW / (n * 1.5));
  const flexW = Math.max(0, usableW - n * base);
  const weights = items.map((it) => Math.max(0.01, Number(it.pct) || 0.01));
  const sumW = weights.reduce((a, b) => a + b, 0) || 1;

  let curX = x;
  const segs = items
    .map((item, idx) => {
      const segW =
        idx === n - 1
          ? Math.max(0, x + w - curX)
          : base + flexW * (weights[idx] / sumW);
      const rect = `<rect x="${curX.toFixed(1)}" y="${y}" width="${segW.toFixed(1)}" height="${h}" fill="${item.color}"/>`;
      curX += segW + seam;
      return rect;
    })
    .join("");

  return `
    <defs>
      <clipPath id="${clipId}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>
      </clipPath>
    </defs>
    <g clip-path="url(#${clipId})">
      ${segs}
    </g>`;
}

/**
 * Character-aware proportional width estimator for SF Pro / Segoe UI labels.
 */
export function measureLabelWidth(text, fontSize = 11.5) {
  let units = 0;
  for (const ch of String(text ?? "")) {
    if ("ilI1tjfr.,:;!'| ".includes(ch)) {
      units += 0.34;
    } else if ("-()[]/".includes(ch)) {
      units += 0.42;
    } else if ("mwMW@%".includes(ch)) {
      units += 0.84;
    } else if (/[A-Z]/.test(ch)) {
      units += 0.66;
    } else {
      units += 0.54;
    }
  }
  return Math.round(units * fontSize);
}

/**
 * Clean proportional width estimator for pill sizing (balanced left/right padding).
 */
export function estimatePillWidth(text, fontSize = 11, padX = 24) {
  return Math.max(44, measureLabelWidth(text, fontSize) + padX);
}
