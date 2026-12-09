import {
  CANVAS_W,
  FONT_MONO,
  FONT_SANS,
  esc,
  stitchCard,
  stitchProseLine,
  stitchRingIcon,
} from "./theme.mjs";

/**
 * Stitch Labs Identity & Tech Stack Masthead (840 x 186, rx=24)
 *   - Left: Dashed Stitch Loop emblem (∞), relaxed-weight headline, indigo mono subtitle,
 *     and pure tech stack rendered as Stitch inline entity pills.
 *   - Right: Swiss hairline divider + 3 real-time telemetry KPI rows (Tokens / GHFind / GitHub).
 */
export function renderHero(t, snapshot) {
  const W = CANVAS_W;
  const H = 186;

  const loopGlyph = `
    <path d="M -9.2 0 C -9.2 -3.6 -6.2 -5.4 -3.4 -3.2 L 3.4 3.2 C 6.2 5.4 9.2 3.6 9.2 0 C 9.2 -3.6 6.2 -5.4 3.4 -3.2 L -3.4 3.2 C -6.2 5.4 -9.2 3.6 -9.2 0 Z" stroke="${t.accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <animate attributeName="opacity" values="0.72;1;0.72" dur="3.6s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/>
    </path>`;

  const line1 = stitchProseLine({
    x: 32,
    y: 145,
    t,
    items: [
      { text: "Building coding agents with", gapAfter: 6 },
      { pill: "TypeScript", gapAfter: 5 },
      { pill: "Python", gapAfter: 5 },
      { pill: "Kotlin", gapAfter: 5 },
      { text: "and", gapAfter: 5 },
      { pill: "Go", gapAfter: 0 },
    ],
  });

  const line2 = stitchProseLine({
    x: 32,
    y: 169,
    t,
    items: [
      { text: "across", gapAfter: 6 },
      { pill: "Agent Harnesses", gapAfter: 1 },
      { text: ",", gapAfter: 6 },
      { pill: "MCP", gapAfter: 6 },
      { text: "and", gapAfter: 6 },
      { pill: "Cloudflare Workers", gapAfter: 1 },
      { text: ".", gapAfter: 0 },
    ],
  });

  const syncDate = snapshot.tokens?.updated || "LIVE";
  const tokensTotal = snapshot.tokens?.total || "0";
  const tokensRank = snapshot.tokens?.rank ? `GLOBAL ${snapshot.tokens.rank}` : "TOKENS.CI";
  const devScore = snapshot.ghfind?.score || "Lv.0";
  const devTop = snapshot.ghfind?.topPct ? snapshot.ghfind.topPct.toUpperCase() : "GHFIND";
  const ghRank = snapshot.overview?.rankLevel || "A+";
  const ghStars = snapshot.overview?.stats?.stars?.value
    ? `${snapshot.overview.stats.stars.value.toUpperCase()} STARS`
    : "GITHUB";

  const rx = 562;
  const rEnd = W - 28;
  const kpiRows = [
    { y: 80, val: tokensTotal, label: "TOTAL TOKENS", meta: tokensRank },
    { y: 120, val: devScore, label: "DEV SCORE", meta: devTop },
    { y: 160, val: ghRank, label: "GITHUB RANK", meta: ghStars },
  ];

  const kpiSvg = kpiRows
    .map(
      (row, idx) => `
      ${idx > 0 ? `<line x1="${rx}" y1="${row.y - 25}" x2="${rEnd}" y2="${row.y - 25}" stroke="${t.divider}" stroke-width="1"/>` : ""}
      <text x="${rx}" y="${row.y}" font-family="${FONT_SANS}" font-size="21" font-weight="500" letter-spacing="-0.6" fill="${t.inkPrimary}">${esc(row.val)}</text>
      <text x="${rx + 84}" y="${row.y - 4}" font-family="${FONT_MONO}" font-size="9.2" font-weight="500" letter-spacing="0.5" fill="${t.inkTertiary}">${esc(row.label)}</text>
      <text x="${rEnd}" y="${row.y - 4}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.4" fill="${t.accent}">${esc(row.meta)}</text>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="KiritoXD — Agent Engineer">
  <title>KiritoXD — Agent Engineer</title>
  ${stitchCard({ x: 0, y: 0, w: W, h: H, t })}

  <!-- Left: Loop Emblem + Identity + Tech Stack Pills -->
  ${stitchRingIcon({ cx: 53, cy: 48, r: 20, dashed: true, t, innerSvg: loopGlyph })}

  <text x="32" y="102" font-family="${FONT_SANS}" font-size="33" font-weight="500" letter-spacing="-0.85" fill="${t.inkPrimary}">KiritoXD</text>
  <text x="33" y="121" font-family="${FONT_MONO}" font-size="10" font-weight="500" letter-spacing="0.95" fill="${t.accent}">AGENT ENGINEER / ORCHESTRATION &amp; TOOLING</text>
  ${line1}
  ${line2}

  <!-- Vertical Swiss Divider -->
  <line x1="538" y1="26" x2="538" y2="${H - 26}" stroke="${t.divider}" stroke-width="1"/>

  <!-- Right: Live Telemetry Readout -->
  <circle cx="${rx + 4}" cy="34" r="3" fill="${t.accent}">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.8s" repeatCount="indefinite"/>
  </circle>
  <text x="${rx + 14}" y="37.5" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.7" fill="${t.inkSecondary}">@KIRITOXDONE</text>
  <text x="${rEnd}" y="37.5" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" font-weight="500" fill="${t.inkTertiary}">${esc(syncDate.toUpperCase())}</text>
  <line x1="${rx}" y1="49" x2="${rEnd}" y2="49" stroke="${t.divider}" stroke-width="1"/>

  ${kpiSvg}
</svg>
`;
}
