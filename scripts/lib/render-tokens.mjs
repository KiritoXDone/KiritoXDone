import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  GUTTER,
  bentoTileDefs,
  bentoTileFrame,
  esc,
  estimatePillWidth,
  measureLabelWidth,
} from "./theme.mjs";
import { displayPath, measureDisplayWidth } from "./typography.mjs";

/**
 * Compact AI Agent Compute 2-Tile Apple Bento (840 x 214)
 *   - Left Tile (488 x 214): Massive 50px token figure, Global Rank pill, spend/sessions,
 *     and recessed 3-column Input / Output / Cache Read (+ efficiency badge) strip.
 *   - Right Tile (340 x 214): macOS Storage model mix bar + 4 aligned rows + active harness chips.
 */
export function renderTokensBento(t, data) {
  const W = CANVAS_W;
  const H = 214;
  const id = `tok-${t.name}`;

  const leftW = 488;
  const rightX = leftW + GUTTER; // 500
  const rightW = W - rightX;     // 340

  const total = data.total || "0";
  const totalW = measureDisplayWidth(total, { size: 46, letterSpacing: -1.8 });
  const rankLabel = data.rank ? `Global ${data.rank}` : "";
  const rankW = rankLabel ? estimatePillWidth(rankLabel, 11) : 0;
  const rankX = leftW - 26 - rankW;

  const cost = data.cost || "";
  const metaTail = [data.activeDays, data.sessions].filter(Boolean).join("  ·  ");

  const input = data.breakdown?.input || "0";
  const output = data.breakdown?.output || "0";
  const cacheRead = data.breakdown?.cacheRead || "0";
  const cacheShare = data.breakdown?.cacheSharePct || "";

  // Compact recessed 3-well tray inside Left Tile (y=134..192, h=58)
  const wellY = 134;
  const wellH = 58;
  const wells = [
    { x: 26, w: 130, label: "INPUT", value: input, badge: "" },
    { x: 166, w: 130, label: "OUTPUT", value: output, badge: "" },
    { x: 306, w: 156, label: "CACHE READ", value: cacheRead, badge: cacheShare },
  ];

  const wellsSvg = wells
    .map((w) => {
      const badgeSvg = w.badge
        ? `
          <rect x="${w.x + w.w - 46}" y="${wellY + 9}" width="37" height="16" rx="8" fill="${t.positiveBg}"/>
          <text x="${w.x + w.w - 27.5}" y="${wellY + 20.3}" text-anchor="middle" font-family="${FONT_TEXT}" font-size="9" font-weight="600" fill="${t.positive}">${esc(w.badge)}</text>`
        : "";
      return `
        <rect x="${w.x + 0.5}" y="${wellY + 0.5}" width="${w.w - 1}" height="${wellH - 1}" rx="12" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        <text x="${w.x + 13}" y="${wellY + 20.5}" font-family="${FONT_TEXT}" font-size="9" font-weight="600" letter-spacing="1.05" fill="${t.inkTertiary}">${esc(w.label)}</text>
        ${badgeSvg}
        <text x="${w.x + 13}" y="${wellY + 45}" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" letter-spacing="-0.45" fill="${t.inkPrimary}">${esc(w.value)}</text>`;
    })
    .join("");

  // Right Tile: Model Mix + Harnesses
  const barX = rightX + 22;
  const barY = 48;
  const barW = rightW - 44; // 296
  const barH = 9;
  const segGap = 2.5;

  const models = (data.models || []).slice(0, 4);
  const topSum = models.reduce((acc, m) => acc + (m.pct || 0), 0);
  const otherPct = topSum > 0 && topSum < 99.2 ? +(100 - topSum).toFixed(1) : 0;
  const barItems = [
    ...models.map((m, idx) => ({
      pct: m.pct || 0,
      color: t.modelPalette[idx % t.modelPalette.length],
    })),
    ...(otherPct > 0 ? [{ pct: otherPct, color: t.modelPalette[5] }] : []),
  ];
  const barTotal = barItems.reduce((a, b) => a + b.pct, 0) || 100;
  const usableBarW = barW - Math.max(0, barItems.length - 1) * segGap;

  let cursorX = barX;
  const segRects = barItems
    .map((item, idx) => {
      const remaining = barX + barW - cursorX;
      const w =
        idx === barItems.length - 1
          ? Math.max(4, remaining)
          : Math.max(5, Math.round((item.pct / barTotal) * usableBarW));
      const clampedW = Math.min(w, remaining);
      const rect = `<rect x="${cursorX.toFixed(1)}" y="${barY}" width="${clampedW.toFixed(1)}" height="${barH}" rx="4" fill="${item.color}"/>`;
      cursorX += clampedW + segGap;
      return rect;
    })
    .join("");

  const modelRowsSvg = models
    .map((m, idx) => {
      const ry = 78 + idx * 19.5;
      const color = t.modelPalette[idx % t.modelPalette.length];
      return `
        <circle cx="${barX + 4}" cy="${ry - 3.6}" r="3.6" fill="${color}"/>
        <text x="${barX + 14}" y="${ry}" font-family="${FONT_TEXT}" font-size="11.5" font-weight="500" fill="${t.inkPrimary}">${esc(m.name)}</text>
        <text x="${barX + barW}" y="${ry}" text-anchor="end" font-family="${FONT_TEXT}" font-size="11.5" font-weight="600" fill="${t.inkSecondary}">${esc(m.pctText)}</text>`;
    })
    .join("");

  // Compact Active Harness Chips at bottom of Right Tile
  const clients = (data.clients || []).slice(0, 4);
  let chipX = barX;
  const chipY = 166;
  const chipsSvg = clients
    .map((client, idx) => {
      const isPrimary = idx === 0;
      const cw = Math.max(42, measureLabelWidth(client, 11) + 29);
      if (chipX + cw > W - 18) return "";
      const x = chipX;
      chipX += cw + 7;
      return `
        <rect x="${x + 0.5}" y="${chipY + 0.5}" width="${cw - 1}" height="25" rx="8" fill="${t.wellBg}" stroke="${isPrimary ? t.accentPillBorder : t.wellBorder}" stroke-width="1"/>
        <circle cx="${x + 10.5}" cy="${chipY + 13}" r="2.5" fill="${isPrimary ? t.accent : t.inkTertiary}"/>
        <text x="${x + 19}" y="${chipY + 16.7}" font-family="${FONT_TEXT}" font-size="11" font-weight="600" fill="${t.inkPrimary}">${esc(client)}</text>`;
    })
    .join("");

  const leftGlow = `
    <ellipse cx="${leftW - 50}" cy="34" rx="195" ry="115" fill="url(#${id}-glow-blue)"/>
    <ellipse cx="${leftW - 130}" cy="18" rx="135" ry="85" fill="url(#${id}-glow-iris)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Agent Compute — ${esc(total)} tokens, ${esc(rankLabel)}">
  <title>Agent Compute — tokens.ci</title>
  <defs>
    ${bentoTileDefs(id, t)}
    <radialGradient id="${id}-glow-blue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.studioBlueOpacity}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-glow-iris" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.accentIris}" stop-opacity="${t.studioIrisOpacity}"/>
      <stop offset="100%" stop-color="${t.accentIris}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Tile A: Hero Compute -->
  ${bentoTileFrame({ x: 0, y: 0, w: leftW, h: H, id, t, extraFill: leftGlow })}
  <text x="26" y="31" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.accent}">AGENT COMPUTE<tspan dx="8" font-weight="500" letter-spacing="0.2" fill="${t.inkTertiary}">·  tokens.ci</tspan></text>
  ${
    rankLabel
      ? `<rect x="${rankX}" y="16" width="${rankW}" height="22" rx="11" fill="${t.accentPillBg}" stroke="${t.accentPillBorder}" stroke-width="1"/>
         <text x="${rankX + rankW / 2}" y="30.8" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.accent}">${esc(rankLabel)}</text>`
      : ""
  }

  ${displayPath(total, { x: 25, y: 90, size: 46, letterSpacing: -1.8, fill: `url(#${id}-title)` })}
  <text x="${(25 + totalW + 10).toFixed(1)}" y="90" font-family="${FONT_DISPLAY}" font-size="16" font-weight="500" letter-spacing="-0.2" fill="${t.inkSecondary}">tokens</text>
  <text x="26" y="117" font-family="${FONT_TEXT}" font-size="12.5" font-weight="600" fill="${t.accent}">${esc(cost)}<tspan dx="8" font-weight="500" fill="${t.inkSecondary}">${metaTail ? `·  ${esc(metaTail)}` : ""}</tspan></text>

  ${wellsSvg}

  <!-- Tile B: Model Mix + Harnesses -->
  ${bentoTileFrame({ x: rightX, y: 0, w: rightW, h: H, id, t })}
  <text x="${barX}" y="31" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">MODEL MIX</text>
  <text x="${barX + barW}" y="31" text-anchor="end" font-family="${FONT_TEXT}" font-size="10" font-weight="500" fill="${t.inkTertiary}">Top ${models.length}</text>

  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="4.5" fill="${t.trackBg}"/>
  ${segRects}
  ${modelRowsSvg}

  <line x1="${barX}" y1="154" x2="${barX + barW}" y2="154" stroke="${t.divider}" stroke-opacity="0.6" stroke-width="1"/>
  ${chipsSvg}
</svg>
`;
}
