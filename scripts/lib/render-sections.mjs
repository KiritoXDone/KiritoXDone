import {
  FONT_DISPLAY,
  FONT_TEXT,
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";

/**
 * 4 Compact Apple Action Tiles (201 x 46, rx=14)
 */
export const PILL_SPECS = [
  {
    id: "telegram",
    label: "Telegram",
    sub: "@kiritoxd",
    accent: false,
    icon: (c) =>
      `<path d="M 30.2 18.4 L 28.2 27.4 C 28.05 28.05 27.68 28.2 27.18 27.9 L 24.3 25.8 L 22.92 27.1 C 22.76 27.25 22.64 27.38 22.35 27.38 L 22.55 24.46 L 27.86 19.7 C 28.1 19.5 27.82 19.4 27.5 19.6 L 20.94 23.7 L 18.12 22.84 C 17.5 22.65 17.49 22.24 18.24 21.94 L 29.36 17.68 C 29.88 17.49 30.33 17.8 30.2 18.4 Z" fill="${c}"/>`,
  },
  {
    id: "tokens",
    label: "tokens.ci",
    sub: "AI Compute",
    accent: true,
    icon: (c) =>
      `<path d="M 24 16.8 C 24.65 20.7 26.3 22.35 30.2 23 C 26.3 23.65 24.65 25.3 24 29.2 C 23.35 25.3 21.7 23.65 17.8 23 C 21.7 22.35 23.35 20.7 24 16.8 Z" fill="${c}"/>`,
  },
  {
    id: "ghfind",
    label: "ghfind",
    sub: "Dev Score",
    accent: false,
    icon: (c) =>
      `<circle cx="22.8" cy="21.8" r="4.3" stroke="${c}" stroke-width="1.6"/><line x1="26" y1="25" x2="29.1" y2="28.1" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  {
    id: "afdian",
    label: "Afdian",
    sub: "Sponsor",
    accent: false,
    icon: (c) =>
      `<path d="M 25.1 16.8 L 19.4 23.7 H 23.6 L 22.4 29.2 L 28.1 22.3 H 23.9 L 25.1 16.8 Z" fill="${c}"/>`,
  },
];

export function renderPill(t, spec) {
  const W = 201;
  const H = 46;
  const id = `pill-${spec.id}-${t.name}`;
  const iconColor = spec.accent ? t.accent : t.inkPrimary;
  const badgeBg = spec.accent ? t.accentPillBg : t.neutralPillBg;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${esc(`${spec.label} — ${spec.sub}`)}">
  <title>${esc(`${spec.label} (${spec.sub})`)}</title>
  <defs>
    ${bentoTileDefs(id, t)}
  </defs>
  ${bentoTileFrame({ x: 0, y: 0, w: W, h: H, r: 14, id, t })}
  <rect x="10" y="9" width="28" height="28" rx="8" fill="${badgeBg}"/>
  ${spec.icon(iconColor)}
  <text x="48" y="21.5" font-family="${FONT_DISPLAY}" font-size="12.5" font-weight="600" letter-spacing="-0.15" fill="${t.inkPrimary}">${esc(spec.label)}</text>
  <text x="48" y="35" font-family="${FONT_TEXT}" font-size="10" font-weight="500" fill="${t.inkTertiary}">${esc(spec.sub)}</text>
  <path d="M ${W - 22} 26 L ${W - 15.8} 19.8 M ${W - 20.6} 19.8 H ${W - 15.8} V 24.6" stroke="${t.inkTertiary}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}
