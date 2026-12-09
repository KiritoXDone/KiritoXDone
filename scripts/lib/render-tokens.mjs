import {
  CANVAS_W,
  FONT_MONO,
  FONT_SANS,
  esc,
  stitchCard,
  stitchKpiLockup,
  stitchProseLine,
  stitchRingIcon,
} from "./theme.mjs";

/**
 * Stitch Labs Expanded Wide Card: Agent Compute (840 x 232, rx=24)
 * Directly mirrors Stitch Loop's expanded top card:
 *   - Left: Cache-efficiency progress ring, relaxed headline, indigo mono category,
 *     prose with inline harness pills, and monochrome token breakdown.
 *   - Right: Monumental KPI lockup + Global Rank delta + 4 un-squished full-width Model Mix tracks.
 */
export function renderTokensBento(t, data) {
  const W = CANVAS_W;
  const H = 232;

  const total = data.total || "0";
  const rank = data.rank || "";
  const cost = data.cost || "";
  const activeDays = data.activeDays || "";
  const sessions = data.sessions || "";
  const input = data.breakdown?.input || "0";
  const output = data.breakdown?.output || "0";
  const cacheRead = data.breakdown?.cacheRead || "0";
  const cacheShareText = data.breakdown?.cacheSharePct || "97.5%";
  const cachePctNum = parseFloat(cacheShareText) / 100 || 0.975;

  const clients = (data.clients || []).slice(0, 3);
  const models = (data.models || []).slice(0, 4);

  const sparkGlyph = `
    <path d="M 0 -7.5 C 0.9 -2.2 2.2 -0.9 7.5 0 C 2.2 0.9 0.9 2.2 0 7.5 C -0.9 2.2 -2.2 0.9 -7.5 0 C -2.2 -0.9 -0.9 -2.2 0 -7.5 Z" fill="${t.accent}"/>`;

  // Prose line 1 with inline indigo entity pills for real active harnesses
  const harnessItems = [{ text: "Orchestrating", gapAfter: 6 }];
  clients.forEach((c, idx) => {
    const isLast = idx === clients.length - 1;
    const isPenultimate = idx === clients.length - 2;
    harnessItems.push({ pill: c, gapAfter: isLast ? 6 : isPenultimate ? 6 : 1 });
    if (isPenultimate) {
      harnessItems.push({ text: "and", gapAfter: 6 });
    } else if (!isLast) {
      harnessItems.push({ text: ",", gapAfter: 6 });
    }
  });
  harnessItems.push({ text: "at scale;", gapAfter: 0 });

  const prose1 = stitchProseLine({ x: 32, y: 147, t, items: harnessItems });

  // Clean 3-column recessed token telemetry strip on bottom-left
  const trayY = 180;
  const trayH = 36;
  const trayW = 396;
  const colW = trayW / 3; // 132
  const breakdownItems = [
    { label: "CACHE READ", val: cacheRead, accent: true },
    { label: "INPUT", val: input, accent: false },
    { label: "OUTPUT", val: output, accent: false },
  ];

  const breakdownSvg = breakdownItems
    .map((item, idx) => {
      const cx = 32 + idx * colW;
      return `
        ${idx > 0 ? `<line x1="${cx}" y1="${trayY + 7}" x2="${cx}" y2="${trayY + trayH - 7}" stroke="${t.divider}" stroke-width="1"/>` : ""}
        <text x="${cx + 12}" y="${trayY + 14}" font-family="${FONT_MONO}" font-size="8.2" font-weight="500" letter-spacing="0.6" fill="${t.inkTertiary}">${item.label}</text>
        <text x="${cx + 12}" y="${trayY + 29}" font-family="${FONT_SANS}" font-size="13" font-weight="600" letter-spacing="-0.25" fill="${item.accent ? t.accent : t.inkPrimary}">${esc(item.val)}</text>`;
    })
    .join("");

  // Right Panel: Stitch KPI Lockup + Un-squished Full-Width Model Mix Tracks
  const rx = 472;
  const rW = W - rx - 32; // 336

  const modelRowsSvg = models
    .map((m, idx) => {
      const ry = 109 + idx * 26;
      const pct = Math.max(0, Math.min(100, Number(m.pct) || 0));
      const fillW = Math.max(8, +((pct / 100) * rW).toFixed(1));
      const isTop = idx === 0;
      return `
        <text x="${rx}" y="${ry}" font-family="${FONT_SANS}" font-size="11.5" font-weight="${isTop ? 500 : 400}" fill="${isTop ? t.inkPrimary : t.inkSecondary}">${esc(m.name)}</text>
        <text x="${rx + rW}" y="${ry}" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" font-weight="${isTop ? 600 : 500}" fill="${isTop ? t.accent : t.inkSecondary}">${esc(m.pctText)}</text>
        <rect x="${rx}" y="${ry + 6}" width="${rW}" height="6" rx="3" fill="${t.barTrack}"/>
        <rect x="${rx}" y="${ry + 6}" width="${fillW}" height="6" rx="3" fill="${isTop ? t.accent : t.accentMid}"/>`;
    })
    .join("");

  const footerLeft = [cost, activeDays, sessions].filter(Boolean).join("  ·  ").toUpperCase();

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Agent Compute — ${esc(total)} tokens, Global ${esc(rank)}">
  <title>Agent Compute — tokens.ci</title>
  ${stitchCard({ x: 0, y: 0, w: W, h: H, t })}

  <!-- Left Half: Ring Icon + Title + Inline Harness Pills + Breakdown -->
  ${stitchRingIcon({ cx: 53, cy: 48, r: 20, progress: cachePctNum, t, innerSvg: sparkGlyph })}

  <text x="32" y="102" font-family="${FONT_SANS}" font-size="28" font-weight="500" letter-spacing="-0.65" fill="${t.inkPrimary}">Agent Compute</text>
  <text x="33" y="121" font-family="${FONT_MONO}" font-size="10" font-weight="500" letter-spacing="0.95" fill="${t.accent}">TOKENS.CI / CACHE EFFICIENCY ${esc(cacheShareText)}</text>

  ${prose1}
  <text x="32" y="168" font-family="${FONT_MONO}" font-size="9.5" font-weight="500" letter-spacing="0.4" fill="${t.inkTertiary}">${esc(footerLeft)}</text>

  <rect x="32.5" y="${trayY + 0.5}" width="${trayW - 1}" height="${trayH - 1}" rx="11" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
  ${breakdownSvg}

  <!-- Right Half: Stitch KPI Lockup + Individual Full-Width Model Mix Bars -->
  ${stitchKpiLockup({ x: rx, y: 54, value: total, line1: "TOTAL", line2: "TOKENS", t, valueSize: 30, gap: 15 })}
  ${
    rank
      ? `<text x="${rx + rW}" y="42" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" letter-spacing="0.3" fill="${t.accent}">▲ ${esc(rank)}</text>`
      : ""
  }

  <line x1="${rx}" y1="71" x2="${rx + rW}" y2="71" stroke="${t.divider}" stroke-width="1"/>
  <text x="${rx}" y="87" font-family="${FONT_MONO}" font-size="9" font-weight="500" letter-spacing="0.8" fill="${t.inkTertiary}">MODEL DISTRIBUTION / TOP ${models.length}</text>
  <text x="${rx + rW}" y="87" text-anchor="end" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">SHARE</text>

  ${modelRowsSvg}

  <!-- Subtle bottom scale footer -->
  <text x="${rx}" y="${H - 16}" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">0%</text>
  <text x="${rx + rW / 2}" y="${H - 16}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">50%</text>
  <text x="${rx + rW}" y="${H - 16}" text-anchor="end" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">100%</text>
</svg>
`;
}
