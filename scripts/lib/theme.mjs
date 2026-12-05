/**
 * Dual-theme architectural design tokens ("Monolith // Telemetry").
 *
 * Unified 840px Swiss grid with x=26 inner rail and x=432 Bento spine.
 * All telemetry data is extracted from KiritoXDone's github-stats-extended
 * endpoints and rendered in 100% path-outlined Instrument Serif + Inter + JetBrains Mono.
 */
export const CANVAS_WIDTH = 840;
export const BENTO_SPINE_X = 432; // Math.round(840 * 0.514)

export const THEMES = {
  dark: {
    name: 'dark',
    canvas: '#0d1117',
    surfaceTop: '#131923',
    surfaceBottom: '#0e131b',
    surfaceSubtle: '#161e2b',
    border: '#212936',
    borderStrong: '#2e3849',
    hairline: '#1c2330',
    specular: '#ffffff',
    specularOpacity: 0.11,
    inkPrimary: '#f3f5f8',
    inkSecondary: '#9aa4b4',
    inkMuted: '#636e80',
    inkFaint: '#3a4354',
    accent: '#ff5226',
    accentTint: '#ff5226',
    accentTintOpacity: 0.13,
    wireframe: '#8b96a8',
    wireframeStrong: 0.42,
    segEmpty: '#1c2432',
    segFillMid: '#7d899c',
    segFillHigh: '#d5dde8',
    barBase: '#273142',
    barMid: '#55637a',
    barHigh: '#c4cddb',
    chartCurve: '#e8edf5',
    chartAreaTop: '#ffffff',
    chartAreaTopOpacity: 0.13,
    modelPalette: ['#ff5226', '#dfe5ef', '#8793a6', '#4d586b', '#2b3444'],
  },
  light: {
    name: 'light',
    canvas: '#ffffff',
    surfaceTop: '#fafbfc',
    surfaceBottom: '#f4f6f9',
    surfaceSubtle: '#eef1f6',
    border: '#dfe4ec',
    borderStrong: '#c9d1dd',
    hairline: '#e6eaf0',
    specular: '#ffffff',
    specularOpacity: 0.92,
    inkPrimary: '#0d1117',
    inkSecondary: '#4b5565',
    inkMuted: '#788396',
    inkFaint: '#b4bcc9',
    accent: '#e03b0d',
    accentTint: '#e03b0d',
    accentTintOpacity: 0.1,
    wireframe: '#3f4959',
    wireframeStrong: 0.46,
    segEmpty: '#e4e8f0',
    segFillMid: '#687487',
    segFillHigh: '#1d2533',
    barBase: '#c8d1de',
    barMid: '#768399',
    barHigh: '#1e2736',
    chartCurve: '#111827',
    chartAreaTop: '#0d1117',
    chartAreaTopOpacity: 0.08,
    modelPalette: ['#e03b0d', '#161d29', '#647082', '#9fa9b8', '#cfd6e2'],
  },
};

export function cardSurfaceDefs(idPrefix, t) {
  return `
    <linearGradient id="${idPrefix}-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.surfaceTop}"/>
      <stop offset="100%" stop-color="${t.surfaceBottom}"/>
    </linearGradient>
    <linearGradient id="${idPrefix}-spec" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.specular}" stop-opacity="0"/>
      <stop offset="22%" stop-color="${t.specular}" stop-opacity="${t.specularOpacity}"/>
      <stop offset="78%" stop-color="${t.specular}" stop-opacity="${t.specularOpacity}"/>
      <stop offset="100%" stop-color="${t.specular}" stop-opacity="0"/>
    </linearGradient>
  `;
}

export function cardFrame(width, height, idPrefix, t, radius = 12) {
  return `
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="url(#${idPrefix}-bg)" stroke="${t.border}" stroke-width="1"/>
  <line x1="${radius}" y1="1.25" x2="${width - radius}" y2="1.25" stroke="url(#${idPrefix}-spec)" stroke-width="1"/>
  `;
}

export function crosshair(cx, cy, arm = 4, stroke = '#3a4354', strokeWidth = 0.85, opacity = 1) {
  const op = opacity < 1 ? ` stroke-opacity="${opacity}"` : '';
  return `<path d="M${cx - arm} ${cy}H${cx + arm}M${cx} ${cy - arm}V${cy + arm}" stroke="${stroke}" stroke-width="${strokeWidth}"${op} stroke-linecap="square"/>`;
}

export function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
