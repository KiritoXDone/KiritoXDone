/**
 * Material 3 Expressive Dual-Theme Design Token System (Dynamic Indigo Seed)
 * 840px Master Bento Grid · Borderless Tonal Surface Hierarchy (rx=28 Extra Large).
 *   - Light: Material You Indigo Tonal Surfaces on Pure GitHub Light Canvas
 *   - Dark:  Material You Deep Indigo Tonal Surfaces on GitHub Dark Canvas
 */

export const CANVAS_W = 840;
export const GUTTER = 12;
export const RADIUS_XL = 28;
export const RADIUS_LG = 18;
export const RADIUS_MD = 14;

export const FONT_DISPLAY =
  "'Google Sans', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";
export const FONT_TEXT =
  "'Google Sans', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";

export const THEMES = {
  light: {
    name: "light",
    surface: "#FAF8FF",
    surfaceLowest: "#FFFFFF",
    surfaceLow: "#F2F3FA",
    surfaceMid: "#ECEDF6",
    surfaceHigh: "#E5E7F1",
    surfaceHighest: "#DFE1EC",
    primary: "#3B5BA9",
    onPrimary: "#FFFFFF",
    primaryContainer: "#DCE3FF",
    onPrimaryContainer: "#001946",
    secondary: "#565E71",
    secondaryContainer: "#DAE2F9",
    onSecondaryContainer: "#131C2B",
    tertiary: "#006A6A",
    tertiaryContainer: "#C2EFEA",
    onTertiaryContainer: "#002020",
    onSurface: "#1A1B21",
    onSurfaceVariant: "#45464F",
    outline: "#757780",
    outlineVariant: "#C5C6D0",
    // Harmonized M3 categorical palettes
    modelPalette: ["#3B5BA9", "#745470", "#006A6A", "#9B5B14", "#4E6629", "#565E71"],
    langPalette: ["#D84A73", "#7E57C2", "#607D8B", "#3B6FA0", "#2B74B9", "#B86E1D"],
    langColors: {
      "C++": "#D84A73",
      Kotlin: "#7E57C2",
      C: "#607D8B",
      Python: "#3B6FA0",
      TypeScript: "#2B74B9",
      Java: "#B86E1D",
      Go: "#00798C",
      Rust: "#B55233",
      JavaScript: "#B38600",
      Shell: "#3E7A48",
    },
  },
  dark: {
    name: "dark",
    surface: "#121318",
    surfaceLowest: "#0D0E13",
    surfaceLow: "#191B22",
    surfaceMid: "#1F2129",
    surfaceHigh: "#292B34",
    surfaceHighest: "#343741",
    primary: "#B2C5FF",
    onPrimary: "#002C71",
    primaryContainer: "#233B78",
    onPrimaryContainer: "#DCE3FF",
    secondary: "#BEC6DC",
    secondaryContainer: "#3E4759",
    onSecondaryContainer: "#DAE2F9",
    tertiary: "#7AD6D2",
    tertiaryContainer: "#134C4B",
    onTertiaryContainer: "#C2EFEA",
    onSurface: "#E3E2E9",
    onSurfaceVariant: "#C4C6D0",
    outline: "#8E9099",
    outlineVariant: "#44464F",
    modelPalette: ["#B2C5FF", "#E2BBDE", "#7AD6D2", "#F2BE78", "#B1D18A", "#BEC6DC"],
    langPalette: ["#F47C9C", "#BFA2FF", "#90A4AE", "#6EA8DE", "#68B5FA", "#E6A254"],
    langColors: {
      "C++": "#F47C9C",
      Kotlin: "#BFA2FF",
      C: "#90A4AE",
      Python: "#6EA8DE",
      TypeScript: "#68B5FA",
      Java: "#E6A254",
      Go: "#67D0E0",
      Rust: "#F09778",
      JavaScript: "#F0CF65",
      Shell: "#8ED095",
    },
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
 * Smooth M3 Expressive scalloped "Cookie" path (MaterialShapes.Cookie12Sided / 8Sided).
 */
export function cookiePath(cx, cy, radius, amp, lobes = 12, steps = 144) {
  let d = "";
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = radius + amp * Math.cos(lobes * a);
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return `${d}Z`;
}

/**
 * M3 Expressive Segmented Pill Bar:
 * Each segment is an individually pill-rounded capsule separated by crisp M3 gaps,
 * with a monotonic minimum floor so small-share items stay legible.
 */
export function renderM3SegmentedBar({
  x,
  y,
  w,
  h = 10,
  items = [],
  trackBg,
  gap = 4,
  minW = 12,
}) {
  const r = +(h / 2).toFixed(1);
  if (!items.length) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${trackBg}"/>`;
  }

  const n = items.length;
  const totalGap = Math.max(0, n - 1) * gap;
  const usable = Math.max(0, w - totalGap);
  const base = Math.min(minW, usable / (n * 1.4));
  const flex = Math.max(0, usable - n * base);
  const weights = items.map((it) => Math.max(0.01, Number(it.pct) || 0.01));
  const sum = weights.reduce((a, b) => a + b, 0) || 1;

  let cx = x;
  return items
    .map((it, i) => {
      const sw =
        i === n - 1
          ? Math.max(h, x + w - cx)
          : base + flex * (weights[i] / sum);
      const seg = `<rect x="${cx.toFixed(1)}" y="${y}" width="${sw.toFixed(1)}" height="${h}" rx="${r}" fill="${it.color}"/>`;
      cx += sw + gap;
      return seg;
    })
    .join("");
}

/**
 * Character-aware proportional width estimator for Google Sans / Roboto labels.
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
      units += 0.55;
    }
  }
  return Math.round(units * fontSize);
}

/**
 * Balanced proportional width estimator for M3 stadium pills.
 */
export function estimatePillWidth(text, fontSize = 11, padX = 24) {
  return Math.max(44, measureLabelWidth(text, fontSize) + padX);
}
