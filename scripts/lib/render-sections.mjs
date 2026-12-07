import {
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";
import { textPath } from "./typography.mjs";

/**
 * 4 Slim Refined Apple Action Tiles (222 x 40, rx=12)
 */
export const PILL_SPECS = [
  {
    id: "telegram",
    label: "Telegram",
    sub: "@kiritoxd",
    accent: false,
    icon: (c) =>
      `<path d="M 27.1 16.0 L 25.3 23.9 C 25.18 24.46 24.85 24.6 24.42 24.33 L 21.9 22.5 L 20.68 23.65 C 20.55 23.78 20.44 23.9 20.19 23.9 L 20.36 21.34 L 25.02 17.16 C 25.23 16.98 24.98 16.89 24.7 17.07 L 18.96 20.66 L 16.48 19.9 C 15.94 19.74 15.93 19.38 16.6 19.12 L 26.35 15.38 C 26.8 15.22 27.2 15.49 27.1 16.0 Z" fill="${c}"/>`,
  },
  {
    id: "tokens",
    label: "tokens.ci",
    sub: "AI Compute",
    accent: true,
    icon: (c) =>
      `<path d="M 21 14.6 C 21.55 18.0 23.0 19.45 26.4 20 C 23.0 20.55 21.55 22.0 21 25.4 C 20.45 22.0 19.0 20.55 15.6 20 C 19.0 19.45 20.45 18.0 21 14.6 Z" fill="${c}"/>`,
  },
  {
    id: "ghfind",
    label: "ghfind",
    sub: "Dev Score",
    accent: false,
    icon: (c) =>
      `<circle cx="20" cy="19" r="3.8" stroke="${c}" stroke-width="1.45"/><line x1="22.8" y1="21.8" x2="25.5" y2="24.5" stroke="${c}" stroke-width="1.55" stroke-linecap="round"/>`,
  },
  {
    id: "afdian",
    label: "Afdian",
    sub: "Sponsor",
    accent: false,
    icon: (c) =>
      `<path d="M 22 14.5 L 17 20.6 H 20.7 L 19.6 25.5 L 24.6 19.4 H 20.9 L 22 14.5 Z" fill="${c}"/>`,
  },
];

export function renderPill(t, spec) {
  const W = 222;
  const H = 40;
  const id = `pill-${spec.id}-${t.name}`;
  const iconColor = spec.accent ? t.accent : t.inkPrimary;
  const badgeBg = spec.accent ? t.accentPillBg : t.neutralPillBg;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${esc(`${spec.label} — ${spec.sub}`)}">
  <title>${esc(`${spec.label} (${spec.sub})`)}</title>
  <defs>
    ${bentoTileDefs(id, t)}
  </defs>
  ${bentoTileFrame({ x: 0, y: 0, w: W, h: H, r: 12, id, t })}
  <rect x="9" y="8" width="24" height="24" rx="7" fill="${badgeBg}"/>
  ${spec.icon(iconColor)}
  ${textPath(spec.label, { x: 42, y: 19, size: 11.5, weight: 600, letterSpacing: -0.15, fill: t.inkPrimary })}
  ${textPath(spec.sub, { x: 42, y: 30.8, size: 9.2, weight: 500, fill: t.inkTertiary })}
  <path d="M ${W - 19} 22.8 L ${W - 13.8} 17.6 M ${W - 17.8} 17.6 H ${W - 13.8} V 21.6" stroke="${t.inkTertiary}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}
