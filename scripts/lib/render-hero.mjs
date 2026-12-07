import {
  CANVAS_W,
  bentoTileDefs,
  bentoTileFrame,
} from "./theme.mjs";
import { richTextPaths, textPath } from "./typography.mjs";

/**
 * Refined Compact Apple Keynote Hero (920 x 142, rx=16)
 * Jewel-like typography + machined Apple Silicon Agent Core die with bus-trace signal flow.
 */
export function renderHero(t, snapshot) {
  const W = CANVAS_W;
  const H = 142;
  const id = `hero-${t.name}`;

  const cx = 824;
  const cy = 83;
  const chipSize = 54;
  const chipHalf = chipSize / 2; // 27
  const chipX = cx - chipHalf;
  const chipY = cy - chipHalf;

  // 5 symmetric machined bus traces extending 17px from each chip edge
  const offsets = [-14, -7, 0, 7, 14];
  const traceLen = 17;
  const tw = 1.15;

  const topTraces = offsets
    .map(
      (o) =>
        `<rect x="${(cx + o - tw / 2).toFixed(2)}" y="${chipY - traceLen}" width="${tw}" height="${traceLen}" rx="0.55" fill="url(#${id}-trace-up)"/>`
    )
    .join("");
  const botTraces = offsets
    .map(
      (o) =>
        `<rect x="${(cx + o - tw / 2).toFixed(2)}" y="${chipY + chipSize}" width="${tw}" height="${traceLen}" rx="0.55" fill="url(#${id}-trace-down)"/>`
    )
    .join("");
  const leftTraces = offsets
    .map(
      (o) =>
        `<rect x="${chipX - traceLen}" y="${(cy + o - tw / 2).toFixed(2)}" width="${traceLen}" height="${tw}" rx="0.55" fill="url(#${id}-trace-left)"/>`
    )
    .join("");
  const rightTraces = offsets
    .map(
      (o) =>
        `<rect x="${chipX + chipSize}" y="${(cy + o - tw / 2).toFixed(2)}" width="${traceLen}" height="${tw}" rx="0.55" fill="url(#${id}-trace-right)"/>`
    )
    .join("");

  const pinColor = t.name === "dark" ? "#8e8e93" : "#aeaeb2";
  const pins = [
    ...offsets.map((o) => `<rect x="${cx + o - 1.25}" y="${chipY - 1.6}" width="2.5" height="2" rx="0.6" fill="${pinColor}" fill-opacity="0.45"/>`),
    ...offsets.map((o) => `<rect x="${cx + o - 1.25}" y="${chipY + chipSize - 0.4}" width="2.5" height="2" rx="0.6" fill="${pinColor}" fill-opacity="0.45"/>`),
    ...offsets.map((o) => `<rect x="${chipX - 1.6}" y="${cy + o - 1.25}" width="2" height="2.5" rx="0.6" fill="${pinColor}" fill-opacity="0.45"/>`),
    ...offsets.map((o) => `<rect x="${chipX + chipSize - 0.4}" y="${cy + o - 1.25}" width="2" height="2.5" rx="0.6" fill="${pinColor}" fill-opacity="0.45"/>`),
  ].join("");

  // Calm optical signal photons gliding along circuit traces
  const photons = [
    { axis: "x", from: chipX - traceLen, to: chipX - 5, fixed: cy - 7, w: 6.5, h: 1.7, dur: "2.8s", begin: "0s", color: t.accent },
    { axis: "x", from: chipX - traceLen, to: chipX - 5, fixed: cy + 7, w: 6.5, h: 1.7, dur: "3.4s", begin: "1.3s", color: t.accentEnd },
    { axis: "y", from: chipY - traceLen, to: chipY - 5, fixed: cx + 7, w: 1.7, h: 6.5, dur: "3.2s", begin: "0.7s", color: t.accentIris },
    { axis: "x", from: chipX + chipSize, to: chipX + chipSize + traceLen - 5, fixed: cy, w: 6.5, h: 1.7, dur: "2.6s", begin: "0.4s", color: t.accent },
    { axis: "x", from: chipX + chipSize, to: chipX + chipSize + traceLen - 5, fixed: cy - 14, w: 6.5, h: 1.7, dur: "3.8s", begin: "1.9s", color: t.accentEnd },
    { axis: "y", from: chipY + chipSize, to: chipY + chipSize + traceLen - 5, fixed: cx - 7, w: 1.7, h: 6.5, dur: "3.3s", begin: "1.1s", color: t.accent },
  ]
    .map((p) => {
      if (p.axis === "x") {
        return `<rect x="${p.from}" y="${(p.fixed - p.h / 2).toFixed(1)}" width="${p.w}" height="${p.h}" rx="0.85" fill="${p.color}" opacity="0">
          <animate attributeName="x" values="${p.from};${p.to}" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite" calcMode="spline" keySplines="0.25 0.1 0.25 1"/>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.18;0.78;1" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite"/>
        </rect>`;
      }
      return `<rect x="${(p.fixed - p.w / 2).toFixed(1)}" y="${p.from}" width="${p.w}" height="${p.h}" rx="0.85" fill="${p.color}" opacity="0">
        <animate attributeName="y" values="${p.from};${p.to}" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite" calcMode="spline" keySplines="0.25 0.1 0.25 1"/>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.18;0.78;1" dur="${p.dur}" begin="${p.begin}" repeatCount="indefinite"/>
      </rect>`;
    })
    .join("");

  // 3x3 Parallel Agent Compute Core Lattice (34x34 centered at cx, cy)
  const cellSize = 9.5;
  const cellGap = 2.8;
  const gridTotal = cellSize * 3 + cellGap * 2; // 34.1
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
        <rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.6" fill="${t.inkPrimary}" fill-opacity="${baseFillOpacity}" stroke="${t.border}" stroke-width="0.65"/>
        <rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.6" fill="${cs.color}" fill-opacity="${baseOp}">
          <animate attributeName="fill-opacity" values="${baseOp};${peakOp};${baseOp}" dur="${cs.dur}" begin="${cs.begin}" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
        </rect>`;
    })
    .join("");

  const midX = +(gridStartX + (cellSize + cellGap)).toFixed(1);
  const midY = +(gridStartY + (cellSize + cellGap)).toFixed(1);

  const syncLabel = snapshot.tokens?.updated ? `Synced ${snapshot.tokens.updated}` : "";
  const topRight = syncLabel ? `@KiritoXDone  ·  ${syncLabel}` : "@KiritoXDone";

  const extraGlow = `
    <ellipse cx="${cx}" cy="${cy}" rx="180" ry="110" fill="url(#${id}-glow-blue)"/>
    <ellipse cx="${cx - 56}" cy="${cy + 16}" rx="135" ry="80" fill="url(#${id}-glow-iris)"/>`;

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
  <circle cx="30" cy="25" r="5.8" fill="${t.accent}" fill-opacity="0.18">
    <animate attributeName="r" values="4.4;7.4;4.4" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    <animate attributeName="fill-opacity" values="0.24;0.05;0.24" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
  </circle>
  <circle cx="30" cy="25" r="2.6" fill="${t.accent}"/>
  ${textPath("AGENT ENGINEER", { x: 42, y: 28.3, size: 9.5, weight: 600, letterSpacing: 1.5, fill: t.accent })}
  ${textPath(topRight, { x: W - 26, y: 28.3, size: 10, weight: 500, anchor: "end", fill: t.inkTertiary })}

  <!-- Refined Keynote Headline -->
  ${textPath("KiritoXD.", { x: 26, y: 74, size: 35, weight: 700, letterSpacing: -1.15, fill: `url(#${id}-title)` })}
  ${richTextPaths(
    [
      { text: "Building coding agents", size: 15.5, weight: 600, letterSpacing: -0.25, fill: t.inkPrimary },
      { text: " that reason, orchestrate, and ship.", size: 15.5, weight: 500, letterSpacing: -0.25, fill: t.inkSecondary },
    ],
    { x: 27, y: 100 }
  )}
  ${textPath("Agent Harnesses · MCP · TypeScript · Python · Kotlin · Go · Cloudflare Workers", { x: 27, y: 122, size: 11, weight: 500, fill: t.inkTertiary })}

  <!-- Right Sculptural Apple Silicon Agent Core Die -->
  <g aria-hidden="true">
    ${topTraces}
    ${botTraces}
    ${leftTraces}
    ${rightTraces}
    ${pins}
    ${photons}

    <rect x="${chipX - 4}" y="${chipY - 4}" width="${chipSize + 8}" height="${chipSize + 8}" rx="15.5" stroke="${t.inkPrimary}" stroke-opacity="${t.name === "dark" ? 0.08 : 0.07}" stroke-width="0.9"/>
    <rect x="${chipX}" y="${chipY}" width="${chipSize}" height="${chipSize}" rx="12.5" fill="url(#${id}-die-fill)" stroke="${t.borderStrong}" stroke-width="0.95"/>
    <rect x="${chipX + 0.5}" y="${chipY + 0.5}" width="${chipSize - 1}" height="${chipSize - 1}" rx="12" stroke="url(#${id}-prism)" stroke-width="1.05" stroke-opacity="0.38">
      <animate attributeName="stroke-opacity" values="0.20;0.62;0.20" dur="4.4s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    </rect>
    <line x1="${chipX + 11}" y1="${chipY + 1}" x2="${chipX + chipSize - 11}" y2="${chipY + 1}" stroke="#ffffff" stroke-opacity="${t.name === "dark" ? 0.24 : 0.9}" stroke-width="0.9"/>

    ${outerCoresSvg}

    <rect x="${midX}" y="${midY}" width="${cellSize}" height="${cellSize}" rx="2.6" fill="${t.accentPillBg}" stroke="url(#${id}-prism)" stroke-width="0.8"/>
    <path d="M ${cx} ${cy - 3.4} C ${cx + 0.4} ${cy - 1} ${cx + 1} ${cy - 0.4} ${cx + 3.4} ${cy} C ${cx + 1} ${cy + 0.4} ${cx + 0.4} ${cy + 1} ${cx} ${cy + 3.4} C ${cx - 0.4} ${cy + 1} ${cx - 1} ${cy + 0.4} ${cx - 3.4} ${cy} C ${cx - 1} ${cy - 0.4} ${cx - 0.4} ${cy - 1} ${cx} ${cy - 3.4} Z" fill="url(#${id}-prism)">
      <animate attributeName="opacity" values="0.72;1;0.72" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    </path>
  </g>
</svg>
`;
}
