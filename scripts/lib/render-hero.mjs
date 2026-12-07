import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";

/**
 * Compact Apple Keynote Hero (840 x 176, rx=22)
 * Pure display confidence — zero filler, fits cleanly at the top of a single-screen Bento wall.
 */
export function renderHero(t, snapshot) {
  const W = CANVAS_W;
  const H = 176;
  const id = `hero-${t.name}`;

  const cx = 736;
  const cy = 92;
  const rBezel = 52;
  const rOuter = 42;
  const rMid = 31;
  const rInner = 19;

  const deg2rad = (d) => (d * Math.PI) / 180;
  const pt = (r, deg) => ({
    x: +(cx + r * Math.cos(deg2rad(deg))).toFixed(1),
    y: +(cy + r * Math.sin(deg2rad(deg))).toFixed(1),
  });

  const ticks = Array.from({ length: 32 }, (_, i) => {
    const deg = i * 11.25;
    const isMajor = i % 4 === 0;
    const p1 = pt(rBezel - (isMajor ? 4.2 : 2.3), deg);
    const p2 = pt(rBezel, deg);
    return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${t.inkPrimary}" stroke-opacity="${isMajor ? 0.16 : 0.08}" stroke-width="${isMajor ? 1.05 : 0.75}" stroke-linecap="round"/>`;
  }).join("");

  const aStart = pt(rMid, -128);
  const aEnd = pt(rMid, 118);
  const n1 = pt(rOuter, -38);
  const n2 = pt(rOuter, 84);
  const n3 = pt(rOuter, 198);

  const spoke = (deg) => {
    const p1 = pt(rInner + 2, deg);
    const p2 = pt(rOuter - 5, deg);
    return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${t.inkPrimary}" stroke-opacity="0.10" stroke-width="0.9"/>`;
  };

  const syncLabel = snapshot.tokens?.updated ? `Synced ${snapshot.tokens.updated}` : "";
  const topRight = syncLabel ? `@KiritoXDone  ·  ${syncLabel}` : "@KiritoXDone";

  const extraGlow = `
    <ellipse cx="${cx}" cy="${cy}" rx="200" ry="135" fill="url(#${id}-glow-blue)"/>
    <ellipse cx="${cx - 64}" cy="${cy + 24}" rx="150" ry="100" fill="url(#${id}-glow-iris)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="KiritoXD — Agent Engineer">
  <title>KiritoXD — Agent Engineer</title>
  <defs>
    ${bentoTileDefs(id, t)}
    <radialGradient id="${id}-glow-blue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.studioBlueOpacity}"/>
      <stop offset="55%" stop-color="${t.accent}" stop-opacity="${+(t.studioBlueOpacity * 0.28).toFixed(3)}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-glow-iris" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.accentIris}" stop-opacity="${t.studioIrisOpacity}"/>
      <stop offset="100%" stop-color="${t.accentIris}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-prism" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="55%" stop-color="${t.accentEnd}"/>
      <stop offset="100%" stop-color="${t.accentIris}"/>
    </linearGradient>
  </defs>

  ${bentoTileFrame({ x: 0, y: 0, w: W, h: H, id, t, extraFill: extraGlow })}

  <!-- Eyebrow -->
  <circle cx="36" cy="31" r="6.8" fill="${t.accent}" fill-opacity="0.18">
    <animate attributeName="r" values="5.2;8.6;5.2" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    <animate attributeName="fill-opacity" values="0.24;0.05;0.24" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
  </circle>
  <circle cx="36" cy="31" r="3.1" fill="${t.accent}"/>
  <text x="50" y="34.8" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" letter-spacing="1.65" fill="${t.accent}">AGENT ENGINEER</text>
  <text x="${W - 32}" y="34.8" text-anchor="end" font-family="${FONT_TEXT}" font-size="11" font-weight="500" fill="${t.inkTertiary}">${esc(topRight)}</text>

  <!-- Monumental Headline -->
  <text x="32" y="92" font-family="${FONT_DISPLAY}" font-size="44" font-weight="700" letter-spacing="-1.6" fill="url(#${id}-title)">KiritoXD.</text>
  <text x="33" y="124" font-family="${FONT_DISPLAY}" font-size="18.5" letter-spacing="-0.32"><tspan font-weight="600" fill="${t.inkPrimary}">Building coding agents</tspan><tspan font-weight="500" fill="${t.inkSecondary}"> that reason, orchestrate, and ship.</tspan></text>
  <text x="33" y="150" font-family="${FONT_TEXT}" font-size="12" font-weight="500" fill="${t.inkTertiary}">Agent Harnesses · MCP · TypeScript · Python · Kotlin · Go · Cloudflare Workers</text>

  <!-- Right Sculptural Agent Core (Horological Counter-Rotating Motion) -->
  <g aria-hidden="true">
    <!-- Anchored Precision Watch Bezel -->
    ${ticks}
    <circle cx="${cx}" cy="${cy}" r="${rOuter}" stroke="${t.inkPrimary}" stroke-opacity="${t.ringOpacityOuter}" stroke-width="1"/>

    <!-- Counter-Rotating Inner Prism Arc & Dashed Track (18s CCW) -->
    <g>
      <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="18s" repeatCount="indefinite"/>
      <circle cx="${cx}" cy="${cy}" r="${rMid}" stroke="${t.inkPrimary}" stroke-opacity="${t.ringOpacityMid}" stroke-width="1" stroke-dasharray="2 3.5"/>
      <path d="M ${aStart.x} ${aStart.y} A ${rMid} ${rMid} 0 1 1 ${aEnd.x} ${aEnd.y}" stroke="url(#${id}-prism)" stroke-width="2" stroke-linecap="round"/>
    </g>

    <circle cx="${cx}" cy="${cy}" r="${rInner}" stroke="${t.inkPrimary}" stroke-opacity="${t.ringOpacityInner}" stroke-width="0.9"/>

    <!-- Orbiting Satellite Nodes & Radial Spokes (26s CW) -->
    <g>
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="26s" repeatCount="indefinite"/>
      ${spoke(-38)}
      ${spoke(84)}
      ${spoke(198)}
      <circle cx="${n1.x}" cy="${n1.y}" r="6.8" fill="${t.accent}" fill-opacity="0.2">
        <animate attributeName="r" values="5.4;9.2;5.4" dur="2.6s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
        <animate attributeName="fill-opacity" values="0.26;0.05;0.26" dur="2.6s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
      </circle>
      <circle cx="${n1.x}" cy="${n1.y}" r="3.3" fill="${t.accent}"/>
      <circle cx="${n2.x}" cy="${n2.y}" r="3.1" fill="${t.wellBg}" stroke="${t.inkSecondary}" stroke-width="1.2"/>
      <circle cx="${n3.x}" cy="${n3.y}" r="3.1" fill="${t.wellBg}" stroke="${t.inkSecondary}" stroke-width="1.2"/>
    </g>

    <!-- Grounded Machined Silicon Core + Breathing Intelligence Spark -->
    <rect x="${cx - 13.5}" y="${cy - 13.5}" width="27" height="27" rx="7.5" fill="${t.wellBg}" stroke="${t.borderStrong}" stroke-width="1"/>
    <path d="M ${cx} ${cy - 6.8} C ${cx + 0.8} ${cy - 2.1} ${cx + 2.1} ${cy - 0.8} ${cx + 6.8} ${cy} C ${cx + 2.1} ${cy + 0.8} ${cx + 0.8} ${cy + 2.1} ${cx} ${cy + 6.8} C ${cx - 0.8} ${cy + 2.1} ${cx - 2.1} ${cy + 0.8} ${cx - 6.8} ${cy} C ${cx - 2.1} ${cy - 0.8} ${cx - 0.8} ${cy - 2.1} ${cx} ${cy - 6.8} Z" fill="url(#${id}-prism)">
      <animate attributeName="opacity" values="0.78;1;0.78" dur="3.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    </path>
  </g>
</svg>
`;
}
