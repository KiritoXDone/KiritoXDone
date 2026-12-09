import { FONT_MONO, FONT_SANS, esc, stitchCard } from "./theme.mjs";

/**
 * 4 Stitch Full-Capsule Action Pills (201 x 44, rx=22)
 */
export const PILL_SPECS = [
  {
    id: "telegram",
    label: "Telegram",
    sub: "@KIRITOXD",
    icon: (c) =>
      `<path d="M 28.4 17.6 L 26.6 25.8 C 26.46 26.38 26.12 26.52 25.67 26.25 L 23.06 24.34 L 21.8 25.52 C 21.66 25.66 21.55 25.78 21.28 25.78 L 21.47 23.12 L 26.28 18.8 C 26.5 18.62 26.24 18.52 25.95 18.71 L 20.0 22.43 L 17.44 21.65 C 16.88 21.48 16.87 21.1 17.55 20.83 L 27.64 16.96 C 28.11 16.79 28.52 17.07 28.4 17.6 Z" fill="${c}"/>`,
  },
  {
    id: "tokens",
    label: "tokens.ci",
    sub: "AI COMPUTE",
    icon: (c) =>
      `<path d="M 23 16.2 C 23.6 19.8 25.2 21.4 28.8 22 C 25.2 22.6 23.6 24.2 23 27.8 C 22.4 24.2 20.8 22.6 17.2 22 C 20.8 21.4 22.4 19.8 23 16.2 Z" fill="${c}"/>`,
  },
  {
    id: "ghfind",
    label: "ghfind",
    sub: "DEV SCORE",
    icon: (c) =>
      `<circle cx="21.8" cy="20.8" r="4.1" stroke="${c}" stroke-width="1.65"/><line x1="24.9" y1="23.9" x2="27.8" y2="26.8" stroke="${c}" stroke-width="1.75" stroke-linecap="round"/>`,
  },
  {
    id: "afdian",
    label: "Afdian",
    sub: "SPONSOR",
    icon: (c) =>
      `<path d="M 24.0 16.2 L 18.6 22.7 H 22.6 L 21.5 27.8 L 26.9 21.3 H 22.9 L 24.0 16.2 Z" fill="${c}"/>`,
  },
];

export function renderPill(t, spec) {
  const W = 201;
  const H = 44;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${esc(`${spec.label} — ${spec.sub}`)}">
  <title>${esc(`${spec.label} (${spec.sub})`)}</title>
  ${stitchCard({ x: 0, y: 0, w: W, h: H, r: 22, t })}
  <circle cx="23" cy="22" r="14" fill="${t.accentSoftBg}"/>
  ${spec.icon(t.accent)}
  <text x="46" y="20.5" font-family="${FONT_SANS}" font-size="12.5" font-weight="500" letter-spacing="-0.15" fill="${t.inkPrimary}">${esc(spec.label)}</text>
  <text x="46" y="33" font-family="${FONT_MONO}" font-size="8.6" font-weight="500" letter-spacing="0.55" fill="${t.inkTertiary}">${esc(spec.sub)}</text>
  <path d="M ${W - 23} 25 L ${W - 17} 19 M ${W - 21.5} 19 H ${W - 17} V 23.5" stroke="${t.accent}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}
