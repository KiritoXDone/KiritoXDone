import { FONT_DISPLAY, FONT_TEXT, esc } from "./theme.mjs";

/**
 * 4 Material 3 Expressive Full-Stadium Action Pills (201 x 48, rx=24)
 * Telegram (@kiritoxd) serves as the primary Filled CTA; secondary links use tonal surfaceHigh.
 */
export const PILL_SPECS = [
  {
    id: "telegram",
    label: "Telegram",
    sub: "@kiritoxd",
    accent: true,
    icon: (c) =>
      `<path d="M 30.2 19.4 L 28.2 28.4 C 28.05 29.05 27.68 29.2 27.18 28.9 L 24.3 26.8 L 22.92 28.1 C 22.76 28.25 22.64 28.38 22.35 28.38 L 22.55 25.46 L 27.86 20.7 C 28.1 20.5 27.82 20.4 27.5 20.6 L 20.94 24.7 L 18.12 23.84 C 17.5 23.65 17.49 23.24 18.24 22.94 L 29.36 18.68 C 29.88 18.49 30.33 18.8 30.2 19.4 Z" fill="${c}"/>`,
  },
  {
    id: "tokens",
    label: "tokens.ci",
    sub: "AI Compute",
    accent: false,
    icon: (c) =>
      `<path d="M 24 17.5 C 24.7 21.5 26.4 23.2 30.4 24 C 26.4 24.8 24.7 26.5 24 30.5 C 23.3 26.5 21.6 24.8 17.6 24 C 21.6 23.2 23.3 21.5 24 17.5 Z" fill="${c}"/>`,
  },
  {
    id: "ghfind",
    label: "ghfind",
    sub: "Dev Score",
    accent: false,
    icon: (c) =>
      `<circle cx="22.8" cy="22.8" r="4.3" stroke="${c}" stroke-width="1.8"/><line x1="26" y1="26" x2="29.1" y2="29.1" stroke="${c}" stroke-width="1.9" stroke-linecap="round"/>`,
  },
  {
    id: "afdian",
    label: "Afdian",
    sub: "Sponsor",
    accent: false,
    icon: (c) =>
      `<path d="M 25.1 17.6 L 19.4 24.6 H 23.6 L 22.4 30.2 L 28.1 23.2 H 23.9 L 25.1 17.6 Z" fill="${c}"/>`,
  },
];

export function renderPill(t, spec) {
  const W = 201;
  const H = 48;
  const isPrimary = Boolean(spec.accent);

  const bg = isPrimary ? t.primary : t.surfaceHigh;
  const titleColor = isPrimary ? t.onPrimary : t.onSurface;
  const subColor = isPrimary ? t.onPrimary : t.onSurfaceVariant;
  const subOpacity = isPrimary ? "0.82" : "1";
  const badgeBg = isPrimary ? t.onPrimary : t.secondaryContainer;
  const badgeOpacity = isPrimary ? "0.18" : "1";
  const iconColor = isPrimary ? t.onPrimary : t.onSecondaryContainer;
  const arrowColor = isPrimary ? t.onPrimary : t.onSurfaceVariant;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${esc(`${spec.label} — ${spec.sub}`)}">
  <title>${esc(`${spec.label} (${spec.sub})`)}</title>
  <rect x="0" y="0" width="${W}" height="${H}" rx="24" fill="${bg}"/>
  <circle cx="24" cy="24" r="15" fill="${badgeBg}" fill-opacity="${badgeOpacity}"/>
  ${spec.icon(iconColor)}
  <text x="48" y="22.5" font-family="${FONT_DISPLAY}" font-size="12.5" font-weight="700" fill="${titleColor}">${esc(spec.label)}</text>
  <text x="48" y="36" font-family="${FONT_TEXT}" font-size="10" font-weight="500" fill="${subColor}" fill-opacity="${subOpacity}">${esc(spec.sub)}</text>
  <path d="M ${W - 23} 27 L ${W - 16.5} 20.5 M ${W - 21.5} 20.5 H ${W - 16.5} V 25.5" stroke="${arrowColor}" stroke-opacity="0.78" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}
