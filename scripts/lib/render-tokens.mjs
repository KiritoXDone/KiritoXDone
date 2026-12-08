import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  GUTTER,
  RADIUS_LG,
  RADIUS_XL,
  esc,
  estimatePillWidth,
  measureLabelWidth,
  renderM3SegmentedBar,
} from "./theme.mjs";

/**
 * Material 3 Expressive Agent Compute 2-Tile Bento (840 x 216, rx=28)
 *   - Left Tile (488 x 216): Expressive primaryContainer hero card with filled primary
 *     Global Rank badge and 3 nested surfaceLowest breakdown tiles (+ tertiaryContainer cache pill).
 *   - Right Tile (340 x 216): surfaceLow Model Mix card with M3 segmented pill bar
 *     and M3 Filter Chips (checkmark on primary harness).
 */
export function renderTokensBento(t, data) {
  const W = CANVAS_W;
  const H = 216;

  const leftW = 488;
  const rightX = leftW + GUTTER; // 500
  const rightW = W - rightX; // 340

  const total = data.total || "0";
  const rankLabel = data.rank ? `Global ${data.rank}` : "";
  const rankW = rankLabel ? estimatePillWidth(rankLabel, 11, 24) : 0;
  const rankX = leftW - 24 - rankW;

  const cost = data.cost || "";
  const metaTail = [data.activeDays, data.sessions].filter(Boolean).join(" · ");

  const input = data.breakdown?.input || "0";
  const output = data.breakdown?.output || "0";
  const cacheRead = data.breakdown?.cacheRead || "0";
  const cacheShare = data.breakdown?.cacheSharePct || "";

  const wellY = 136;
  const wellH = 58;
  const wells = [
    { x: 24, w: 132, label: "INPUT", value: input, badge: "" },
    { x: 164, w: 132, label: "OUTPUT", value: output, badge: "" },
    { x: 304, w: 160, label: "CACHE READ", value: cacheRead, badge: cacheShare },
  ];

  const wellsSvg = wells
    .map((w) => {
      let badgeSvg = "";
      if (w.badge) {
        const bw = Math.max(40, measureLabelWidth(w.badge, 9.5) + 14);
        const bx = w.x + w.w - bw - 8;
        badgeSvg = `
      <rect x="${bx}" y="${wellY + 9}" width="${bw}" height="18" rx="9" fill="${t.tertiaryContainer}"/>
      <text x="${(bx + bw / 2).toFixed(1)}" y="${wellY + 21.2}" text-anchor="middle" font-family="${FONT_TEXT}" font-size="9.5" font-weight="700" fill="${t.onTertiaryContainer}">${esc(w.badge)}</text>`;
      }
      return `
    <rect x="${w.x}" y="${wellY}" width="${w.w}" height="${wellH}" rx="${RADIUS_LG}" fill="${t.surfaceLowest}" fill-opacity="0.92"/>
    <text x="${w.x + 14}" y="${wellY + 21}" font-family="${FONT_TEXT}" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="${t.onSurfaceVariant}">${esc(w.label)}</text>
    ${badgeSvg}
    <text x="${w.x + 14}" y="${wellY + 46}" font-family="${FONT_DISPLAY}" font-size="19.5" font-weight="700" letter-spacing="-0.4" fill="${t.onSurface}">${esc(w.value)}</text>`;
    })
    .join("");

  // Right Tile: Model Mix + M3 Filter Chips
  const barX = rightX + 24;
  const barY = 50;
  const barW = rightW - 48; // 292

  const models = (data.models || []).slice(0, 4);
  const segBarSvg = renderM3SegmentedBar({
    x: barX,
    y: barY,
    w: barW,
    h: 10,
    items: models.map((m, idx) => ({
      pct: m.pct || 0,
      color: t.modelPalette[idx % t.modelPalette.length],
    })),
    trackBg: t.surfaceHighest,
    gap: 4,
    minW: 12,
  });

  const modelRowsSvg = models
    .map((m, idx) => {
      const ry = 82 + idx * 20;
      const color = t.modelPalette[idx % t.modelPalette.length];
      return `
    <rect x="${barX}" y="${ry - 8.5}" width="10" height="10" rx="5" fill="${color}"/>
    <text x="${barX + 18}" y="${ry}" font-family="${FONT_TEXT}" font-size="12" font-weight="500" fill="${t.onSurface}">${esc(m.name)}</text>
    <text x="${barX + barW}" y="${ry}" text-anchor="end" font-family="${FONT_TEXT}" font-size="12" font-weight="700" fill="${t.onSurfaceVariant}">${esc(m.pctText)}</text>`;
    })
    .join("");

  const clients = (data.clients || []).slice(0, 4);
  let chipX = barX;
  const chipY = 166;
  const chipsSvg = clients
    .map((client, idx) => {
      const sel = idx === 0;
      const cw = Math.max(44, measureLabelWidth(client, 11) + (sel ? 34 : 24));
      if (chipX + cw > W - 18) return "";
      const x = chipX;
      chipX += cw + 8;
      if (sel) {
        return `
    <rect x="${x}" y="${chipY}" width="${cw}" height="28" rx="14" fill="${t.secondaryContainer}"/>
    <path d="M ${x + 10} ${chipY + 14.5} L ${x + 13} ${chipY + 17.5} L ${x + 18.5} ${chipY + 11.2}" stroke="${t.onSecondaryContainer}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${x + 23}" y="${chipY + 18}" font-family="${FONT_TEXT}" font-size="11" font-weight="600" fill="${t.onSecondaryContainer}">${esc(client)}</text>`;
      }
      return `
    <rect x="${x}" y="${chipY}" width="${cw}" height="28" rx="14" fill="${t.surfaceHigh}"/>
    <text x="${(x + cw / 2).toFixed(1)}" y="${chipY + 18}" text-anchor="middle" font-family="${FONT_TEXT}" font-size="11" font-weight="600" fill="${t.onSurfaceVariant}">${esc(client)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Agent Compute — ${esc(total)} tokens, ${esc(rankLabel)}">
  <title>Agent Compute — tokens.ci</title>

  <!-- Tile A: Expressive primaryContainer Hero Compute -->
  <rect x="0" y="0" width="${leftW}" height="${H}" rx="${RADIUS_XL}" fill="${t.primaryContainer}"/>
  <text x="24" y="33" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.onPrimaryContainer}" fill-opacity="0.78">AGENT COMPUTE <tspan font-weight="500" letter-spacing="0.2" fill-opacity="0.65">· tokens.ci</tspan></text>
  ${
    rankLabel
      ? `<rect x="${rankX}" y="17" width="${rankW}" height="24" rx="12" fill="${t.primary}"/>
  <text x="${(rankX + rankW / 2).toFixed(1)}" y="32.6" text-anchor="middle" font-family="${FONT_TEXT}" font-size="11" font-weight="700" fill="${t.onPrimary}">${esc(rankLabel)}</text>`
      : ""
  }

  <text x="23" y="92" font-family="${FONT_DISPLAY}" font-size="50" font-weight="700" letter-spacing="-1.8" fill="${t.onPrimaryContainer}">${esc(total)}<tspan dx="10" font-size="16" font-weight="600" letter-spacing="0" fill-opacity="0.72">tokens</tspan></text>
  <text x="25" y="119" font-family="${FONT_TEXT}" font-size="13" font-weight="700" fill="${t.onPrimaryContainer}">${esc(cost)}<tspan dx="8" font-weight="500" fill-opacity="0.75">${metaTail ? `· ${esc(metaTail)}` : ""}</tspan></text>

  ${wellsSvg}

  <!-- Tile B: Surface Container Low — Model Mix + Harnesses -->
  <rect x="${rightX}" y="0" width="${rightW}" height="${H}" rx="${RADIUS_XL}" fill="${t.surfaceLow}"/>
  <text x="${barX}" y="33" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.onSurfaceVariant}">MODEL MIX</text>
  <text x="${barX + barW}" y="33" text-anchor="end" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.outline}">Top ${models.length}</text>

  ${segBarSvg}
  ${modelRowsSvg}
  ${chipsSvg}
</svg>
`;
}
