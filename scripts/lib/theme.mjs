/**
 * Dual-theme architectural design tokens ("Monolith // Telemetry — Extended Edition").
 *
 * Canvas width locked to 762px with x=25 inner rail and x=392 Bento spine
 * to align pixel-for-pixel with KiritoXDone's github-stats-extended cards.
 *
 * Dark mode blends seamlessly onto GitHub Dark (#0d1117).
 * Light mode blends seamlessly onto GitHub Light (#ffffff).
 * Accent: International Signal Vermilion — Leica / Braun / Swiss precision.
 */
export const CANVAS_WIDTH = 762;
export const BENTO_SPINE_X = 392; // Math.round(762 * 0.514)

export const THEMES = {
  dark: {
    name: 'dark',
    canvas: '#0d1117',
    surface: '#11161f',
    border: '#212936',
    borderStrong: '#2e3849',
    hairline: '#1c2330',
    specular: '#ffffff',
    specularOpacity: 0.1,
    inkPrimary: '#f3f5f8',
    inkSecondary: '#9aa4b4',
    inkMuted: '#636e80',
    inkFaint: '#3a4354',
    accent: '#ff5226',
    wireframe: '#8b96a8',
    wireframeStrong: 0.42,
    // Bare hex tokens forwarded to github-stats-extended query params
    ext: {
      bg_color: '11161f',
      border_color: '212936',
      title_color: 'f3f5f8',
      icon_color: 'ff5226',
      text_color: '9aa4b4',
      ring_color: 'ff5226',
    },
  },
  light: {
    name: 'light',
    canvas: '#ffffff',
    surface: '#fafbfc',
    border: '#dfe4ec',
    borderStrong: '#c9d1dd',
    hairline: '#e6eaf0',
    specular: '#ffffff',
    specularOpacity: 0.9,
    inkPrimary: '#0d1117',
    inkSecondary: '#4b5565',
    inkMuted: '#788396',
    inkFaint: '#b4bcc9',
    accent: '#e03b0d',
    wireframe: '#3f4959',
    wireframeStrong: 0.46,
    // Bare hex tokens forwarded to github-stats-extended query params
    ext: {
      bg_color: 'fafbfc',
      border_color: 'dfe4ec',
      title_color: '0d1117',
      icon_color: 'e03b0d',
      text_color: '4b5565',
      ring_color: 'e03b0d',
    },
  },
};

export function cardSurfaceDefs(idPrefix, t) {
  return `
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
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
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
