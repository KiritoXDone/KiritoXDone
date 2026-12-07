import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";
import { displayPath } from "./typography.mjs";

/**
 * Compact Apple Keynote Hero (840 x 176, rx=22)
 * Features an Apple Silicon "Agent Core" processor die with machined bus-trace signal photons
 * and calm asynchronous 3x3 parallel compute core illumination.
 */
export function renderHero(t, snapshot) {
  const W = CANVAS_W;
  const H = 176;
  const id = `hero-${t.name}`;

  const cx = 730;
  const cy = 104;
  const chipSize = 68;
  const chipHalf = chipSize / 2; // 34
  const chipX = cx - chipHalf;
  const chipY = cy - chipHalf;

  // 5 symmetric machined bus traces extending 22px from each of the 4 chip edges.
  // Uses <rect> (non-zero bbox) instead of <line> so objectBoundingBox gradients always render.
  const offsets = [-18, -9, 0, 9, 18];
  const traceLen = 22;
  const tw = 1.3;

  const topTraces = offsets
    .map(
      (o) =>
        `<rect x="${(cx + o - tw / 2).toFixed(2)}" y="${chipY - traceLen}" width="${tw}" height="${traceLen}" rx="0.65" fill="url(#${id}-trace-up)"/>`
    )
    .join("");
  const botTraces = offsets
    .map(
      (o) =>
        `<rect x="${(cx + o - tw / 2).toFixed(2)}" y="${chipY + chipSize}" width="${tw}" height="${traceLen}" rx="0.65" fill="url(#${id}-trace-down)"/>`
    )
    .join("");
  const leftTraces = offsets
    .map(
      (o) =>
        `<rect x="${chipX - traceLen}" y="${(cy + o - tw / 2).toFixed(2)}" width="${traceLen}" height="${tw}" rx="0.65" fill="url(#${id}-trace-left)"/>`
    )
    .join("");
  const rightTraces = offsets
    .map(
      (o) =>
        `<rect x="${chipX + chipSize}" y="${(cy + o - tw / 2).toFixed(2)}" width="${traceLen}" height="${tw}" rx="0.65" fill="url(#${id}-trace-right)"/>`
    )
    .join("");

  // Subtle machined pin pads right where traces meet the titanium package
  const pinColor = t.name === "dark" ? "#8e8e93" : "#aeaeb2";
  const pins = [
    ...offsets.map((o) => `<rect x="${cx + o - 1.5}" y="${chipY - 2}" width="3" height="2.4" rx="0.8" fill="${pinColor}" fill-opacity="0.45"/>`),
    ...offsets.map((o) => `<rect x="${cx + o - 1.5}" y="${chipY + chipSize - 0.4}" width="3" height="2.4" rx="0.8" fill="${pinColor}" fill-opacity="0.45"/>`),
    ...offsets.map((o) => `<rect x="${chipX - 2}" y="${cy + o - 1.5}" width="2.4" height="3" rx="0.8" fill="${pinColor}" fill-opacity="0.45"/>`),
    ...offsets.map((o) => `<rect x="${chipX + chipSize - 0.4}" y="${cy + o - 1.5}" width="2.4" height="3" rx="0.8" fill="${pinColor}" fill-opacity="0.45"/>`),
  ].join("");

  // Calm optical signal photons gliding along circuit traces (inward left/top, outward right/bottom)
  const photons = [
    // Left -> In (Context / Prompt)
    {
      axis: "x",
      from: chipX - traceLen,
      to: chipX - 6,
      fixed: cy - 9,
      w: 8,
      h: 2,
      dur: "2.8s",
      begin: "0s",
      color: t.accent,
    },
    {
      axis: "x",
      from: chipX - traceLen,
      to: chipX - 6,
      fixed: cy + 9,
      w: 8,
      h: 2,
      dur: "3.4s",
      begin: "1.3s",
      color: t.accentEnd,
    },
    // Top -> In (Tools / MCP)
    {
      axis: "y",
      from: chipY - traceLen,
      to: chipY - 6,
      fixed: cx + 9,
      w: 2,
      h: 8,
      dur: "3.2s",
      begin: "0.7s",
      color: t.accentIris,
    },
    // Right -> Out (Code / Ship)
    {
      axis: "x",
      from: chipX + chipSize,
      to: chipX + chipSize + traceLen - 6,
      fixed: cy,
      w: 8,
      h: 2,
      dur: "2.6s",
      begin: "0.4s",
      color: t.accent,
    },
    {
      axis: "x",
      from: chipX + chipSize,
      to: chipX + chipSize + traceLen - 6,
      fixed: cy - 18,
      w: 8,
      h: 2,
      dur: "3.8s",
      begin: "1.9s",
      color: t.accentEnd,
    },
    // Bottom -> Out (Verify / Telemetry)
    {
      axis: "y",
      from: chipY + chipSize,
      to: chipY + chipSize + traceLen - 6,
      fixed: cx - 9,
      w: 2,
      h: 8,
      dur: "3.3s",
      begin: "1.1s",
      color: t.accent,
    },
  ]
    .map((p) => {
      if (p.axis === "x") {
        return `<rect x="${p.from}" y="${(p.fixed - p.h / 2).toFixed(1)}" width="${p.w}" height="${p.h}" rx="1" fill="${p.color}" opacity="0">
          <animate attributeName="x" values="${p.from};${p.to}" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite" calcMode="spline" keySplines="0.25 0.1 0.25 1"/>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.18;0.78;1" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite"/>
        </rect>`;
      }
      return `<rect x="${(p.fixed - p.w / 2).toFixed(1)}" y="${p.from}" width="${p.w}" height="${p.h}" rx="1" fill="${p.color}" opacity="0">
        <animate attributeName="y" values="${p.from};${p.to}" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite" calcMode="spline" keySplines="0.25 0.1 0.25 1"/>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.18;0.78;1" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite"/>
      </rect>`;
    })
    .join("");

  // 3x3 Parallel Agent Compute Core Grid inside the Silicon Die (42x42 centered at cx, cy)
  const cellSize = 12;
  const cellGap = 3.5;
  const gridTotal = cellSize * 3 + cellGap * 2; // 43
  const gridStartX = cx - gridTotal / 2;
  const gridStartY = cy - gridTotal / 2;

  const coreSchedules = [
    { r: 0, c: 0, dur: "3.6s", begin: "0.0s", peak: 0.62, color: t.accent },
    { r: 0, c: 1, dur: "4.2s", begin: "1.2s", peak: 0.48, color: t.accentEnd },
    { r: 0, c: 2, dur: "3.4s", begin: "2.0s", peak: 0.56, color: t.accentIris },
    { r: 1, c: 0, dur: "4.0s", begin: "1.7s", peak: 0.52, color: t.accentEnd },
    { r: 1, c: 2, dur: "3.2s", begin: "0.6s", peak: 0.66, color: t.accent },
    { r: 2, c: 0, dur: "4.4s", begin: "0.9s", peak: 0.48, color: t.accentIris },
    { r: 2, c: 1, dur: "3.8s", begin: "2.3s", peak: 0.54, color: t.accent },
    { r: 2, c: 2, dur: "3.5s", begin: "0.3s", peak: 0.58, color: t.accentEnd },
  ];

  const baseFillOpacity = t.name === "dark" ? 0.06 : 0.045;
  const outerCoresSvg = coreSchedules
    .map((cs) => {
      const x = +(gridStartX + cs.c * (cellSize + cellGap)).toFixed(1);
      const y = +(gridStartY + cs.r * (cellSize + cellGap)).toFixed(1);
      const baseOp = t.name === "dark" ? 0.08 : 0.06;
      const peakOp = t.name === "dark" ? cs.peak : +(cs.peak * 0.58).toFixed(2);
      return `
        <rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="3.2" fill="${t.inkPrimary}" fill-opacity="${baseFillOpacity}" stroke="${t.border}" stroke-width="0.75"/>
        <rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="3.2" fill="${cs.color}" fill-opacity="${baseOp}">
          <animate attributeName="fill-opacity" values="${baseOp};${peakOp};${baseOp}" dur="${cs.dur}" begin="${cs.begin}" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
        </rect>`;
    })
    .join("");

  // Center core (1, 1) holds the breathing 4-point Agent Intelligence spark
  const midX = +(gridStartX + (cellSize + cellGap)).toFixed(1);
  const midY = +(gridStartY + (cellSize + cellGap)).toFixed(1);

  const syncLabel = snapshot.tokens?.updated ? `Synced ${snapshot.tokens.updated}` : "";
  const topRight = syncLabel ? `@KiritoXDone  ·  ${syncLabel}` : "@KiritoXDone";

  const extraGlow = `
    <ellipse cx="${cx}" cy="${cy}" rx="195" ry="130" fill="url(#${id}-glow-blue)"/>
    <ellipse cx="${cx - 60}" cy="${cy + 20}" rx="145" ry="95" fill="url(#${id}-glow-iris)"/>`;

  const traceBaseOp = t.name === "dark" ? 0.34 : 0.24;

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
    <linearGradient id="${id}-die-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.name === "dark" ? "#232328" : "#ffffff"}"/>
      <stop offset="100%" stop-color="${t.name === "dark" ? "#121215" : "#efeff4"}"/>
    </linearGradient>
    <linearGradient id="${id}-trace-up" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="${t.inkPrimary}" stop-opacity="${traceBaseOp}"/>
      <stop offset="100%" stop-color="${t.inkPrimary}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-trace-down" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.inkPrimary}" stop-opacity="${traceBaseOp}"/>
      <stop offset="100%" stop-color="${t.inkPrimary}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-trace-left" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0%" stop-color="${t.inkPrimary}" stop-opacity="${traceBaseOp}"/>
      <stop offset="100%" stop-color="${t.inkPrimary}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-trace-right" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.inkPrimary}" stop-opacity="${traceBaseOp}"/>
      <stop offset="100%" stop-color="${t.inkPrimary}" stop-opacity="0"/>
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

  <!-- Monumental Headline (Sora Bold vector display) -->
  ${displayPath("KiritoXD.", { x: 32, y: 92, size: 42, letterSpacing: -1.4, fill: `url(#${id}-title)` })}
  <text x="33" y="124" font-family="${FONT_DISPLAY}" font-size="18.5" letter-spacing="-0.32"><tspan font-weight="600" fill="${t.inkPrimary}">Building coding agents</tspan><tspan font-weight="500" fill="${t.inkSecondary}"> that reason, orchestrate, and ship.</tspan></text>
  <text x="33" y="150" font-family="${FONT_TEXT}" font-size="12" font-weight="500" fill="${t.inkTertiary}">Agent Harnesses · MCP · TypeScript · Python · Kotlin · Go · Cloudflare Workers</text>

  <!-- Right Sculptural Apple Silicon Agent Core Die -->
  <g aria-hidden="true">
    <!-- 20 Symmetric Machined Bus Traces + Terminal Pins + Gliding Optical Photons -->
    ${topTraces}
    ${botTraces}
    ${leftTraces}
    ${rightTraces}
    ${pins}
    ${photons}

    <!-- Subtle Outer Substrate Frame -->
    <rect x="${chipX - 5}" y="${chipY - 5}" width="${chipSize + 10}" height="${chipSize + 10}" rx="19" stroke="${t.inkPrimary}" stroke-opacity="${t.name === "dark" ? 0.08 : 0.07}" stroke-width="1"/>

    <!-- Machined Titanium Silicon Package -->
    <rect x="${chipX}" y="${chipY}" width="${chipSize}" height="${chipSize}" rx="15.5" fill="url(#${id}-die-fill)" stroke="${t.borderStrong}" stroke-width="1"/>
    <!-- Full Closed 360° Subtle Breathing Prism Rim -->
    <rect x="${chipX + 0.5}" y="${chipY + 0.5}" width="${chipSize - 1}" height="${chipSize - 1}" rx="15" stroke="url(#${id}-prism)" stroke-width="1.2" stroke-opacity="0.38">
      <animate attributeName="stroke-opacity" values="0.20;0.62;0.20" dur="4.4s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    </rect>
    <!-- Top Chamfer Specular Catch -->
    <line x1="${chipX + 14}" y1="${chipY + 1}" x2="${chipX + chipSize - 14}" y2="${chipY + 1}" stroke="#ffffff" stroke-opacity="${t.name === "dark" ? 0.24 : 0.9}" stroke-width="1"/>

    <!-- 3x3 Parallel Agent Compute Lattice -->
    ${outerCoresSvg}

    <!-- Central Agent Orchestration Core -->
    <rect x="${midX}" y="${midY}" width="${cellSize}" height="${cellSize}" rx="3.2" fill="${t.accentPillBg}" stroke="url(#${id}-prism)" stroke-width="0.9"/>
    <path d="M ${cx} ${cy - 4.2} C ${cx + 0.5} ${cy - 1.3} ${cx + 1.3} ${cy - 0.5} ${cx + 4.2} ${cy} C ${cx + 1.3} ${cy + 0.5} ${cx + 0.5} ${cy + 1.3} ${cx} ${cy + 4.2} C ${cx - 0.5} ${cy + 1.3} ${cx - 1.3} ${cy + 0.5} ${cx - 4.2} ${cy} C ${cx - 1.3} ${cy - 0.5} ${cx - 0.5} ${cy - 1.3} ${cx} ${cy - 4.2} Z" fill="url(#${id}-prism)">
      <animate attributeName="opacity" values="0.72;1;0.72" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    </path>
  </g>
</svg>
`;
}
