import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  RADIUS_XL,
  cookiePath,
  esc,
  measureLabelWidth,
} from "./theme.mjs";

const STACK_TAGS = [
  "Agent Harnesses",
  "MCP",
  "Kotlin / Compose",
  "TypeScript",
  "Python",
  "Go",
];

/**
 * Material 3 Expressive Hero Card (840 x 180, rx=28)
 * Features a borderless tonal surface, M3 status/sync chips, stack pills,
 * and a slowly rotating 12-petal M3 Expressive "Agent Core" scalloped emblem.
 */
export function renderHero(t, snapshot) {
  const W = CANVAS_W;
  const H = 180;
  const id = `hero-${t.name}`;

  const cx = 724;
  const cy = 108;
  const outerCookie = cookiePath(cx, cy, 46, 3.8, 12);
  const innerCookie = cookiePath(cx, cy, 28, 2.2, 8);

  const syncText = snapshot.tokens?.updated
    ? `@KiritoXDone · ${snapshot.tokens.updated}`
    : "@KiritoXDone";
  const syncW = measureLabelWidth(syncText, 11) + 26;

  let tx = 28;
  const chipsSvg = STACK_TAGS.map((tag, i) => {
    const tw = measureLabelWidth(tag, 10.5) + 20;
    const x = tx;
    tx += tw + 7;
    const bg = i === 0 ? t.secondaryContainer : t.surfaceHigh;
    const fg = i === 0 ? t.onSecondaryContainer : t.onSurfaceVariant;
    return `
    <rect x="${x}" y="138" width="${tw}" height="24" rx="12" fill="${bg}"/>
    <text x="${(x + tw / 2).toFixed(1)}" y="153.5" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${fg}">${esc(tag)}</text>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="KiritoXD — Agent Engineer">
  <title>KiritoXD — Agent Engineer</title>
  <defs>
    <clipPath id="${id}-clip">
      <rect x="0" y="0" width="${W}" height="${H}" rx="${RADIUS_XL}"/>
    </clipPath>
  </defs>

  <!-- Borderless M3 Tonal Surface + Expressive Soft Geometry Backdrop -->
  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${t.surfaceLow}"/>
    <circle cx="748" cy="96" r="142" fill="${t.primaryContainer}" fill-opacity="0.32"/>
    <circle cx="640" cy="185" r="95" fill="${t.tertiaryContainer}" fill-opacity="0.28"/>
  </g>

  <!-- Top-left M3 Tonal Status Pill -->
  <rect x="28" y="22" width="144" height="24" rx="12" fill="${t.primaryContainer}"/>
  <circle cx="43" cy="34" r="3.6" fill="${t.primary}">
    <animate attributeName="opacity" values="1;0.45;1" dur="2.6s" repeatCount="indefinite"/>
  </circle>
  <text x="54" y="37.6" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="0.6" fill="${t.onPrimaryContainer}">AGENT ENGINEER</text>

  <!-- Top-right Sync Pill -->
  <rect x="${W - 28 - syncW}" y="22" width="${syncW}" height="24" rx="12" fill="${t.surfaceHigh}"/>
  <text x="${(W - 28 - syncW / 2).toFixed(1)}" y="37.5" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="500" fill="${t.onSurfaceVariant}">${esc(syncText)}</text>

  <!-- Expressive Display Headline -->
  <text x="28" y="95" font-family="${FONT_DISPLAY}" font-size="44" font-weight="700" letter-spacing="-1.4" fill="${t.onSurface}">KiritoXD<tspan fill="${t.primary}">.</tspan></text>
  <text x="29" y="122" font-family="${FONT_DISPLAY}" font-size="16.5" font-weight="500" letter-spacing="-0.15" fill="${t.onSurfaceVariant}"><tspan font-weight="600" fill="${t.onSurface}">Building coding agents</tspan> that reason, orchestrate, and ship.</text>

  <!-- Bottom Tonal Stack Pills -->
  ${chipsSvg}

  <!-- Right M3 Expressive 12-Scallop Cookie Emblem ("Agent Core") -->
  <g aria-hidden="true">
    <path d="${outerCookie}" fill="${t.primaryContainer}">
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="48s" repeatCount="indefinite"/>
    </path>
    <path d="${innerCookie}" fill="${t.primary}" fill-opacity="0.16">
      <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="32s" repeatCount="indefinite"/>
    </path>
    <circle cx="${cx}" cy="${cy}" r="20" fill="${t.primary}"/>
    <path d="M ${cx} ${cy - 10} C ${cx + 1.4} ${cy - 3} ${cx + 3} ${cy - 1.4} ${cx + 10} ${cy} C ${cx + 3} ${cy + 1.4} ${cx + 1.4} ${cy + 3} ${cx} ${cy + 10} C ${cx - 1.4} ${cy + 3} ${cx - 3} ${cy + 1.4} ${cx - 10} ${cy} C ${cx - 3} ${cy - 1.4} ${cx - 1.4} ${cy - 3} ${cx} ${cy - 10} Z" fill="${t.onPrimary}"/>
    <rect x="${cx - 62}" y="${cy - 32}" width="17" height="9.5" rx="4.75" fill="${t.tertiary}"/>
    <circle cx="${cx + 54}" cy="${cy - 24}" r="5" fill="${t.secondary}"/>
    <rect x="${cx + 42}" y="${cy + 30}" width="21" height="9.5" rx="4.75" fill="${t.tertiaryContainer}" stroke="${t.tertiary}" stroke-width="1.5"/>
    <circle cx="${cx - 48}" cy="${cy + 34}" r="4.2" fill="${t.primary}" fill-opacity="0.55"/>
  </g>
</svg>
`;
}
