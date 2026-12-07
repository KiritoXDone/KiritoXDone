import {
  CANVAS_W,
  GUTTER,
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";
import {
  centeredTextPath,
  measurePillWidth,
  measureText,
  richTextPaths,
  textPath,
} from "./typography.mjs";

/**
 * Refined AI Agent Compute 2-Tile Apple Bento (920 x 168, rx=16)
 *   - Left Tile (544 x 168): Crisp 39px token figure, Global Rank pill, spend/sessions,
 *     and slim 3-well Input / Output / Cache Read (+ hit efficiency badge) tray.
 *   - Right Tile (366 x 168): macOS Storage model mix bar + 4 tight decimal-aligned rows + harness pills.
 */
export function renderTokensBento(t, data) {
  const W = CANVAS_W;
  const H = 168;
  const id = `tok-${t.name}`;

  const leftW = 544;
  const rightX = leftW + GUTTER; // 554
  const rightW = W - rightX;     // 366

  const total = data.total || "0";
  const rankLabel = data.rank ? `Global ${data.rank}` : "";
  const rankW = rankLabel ? measurePillWidth(rankLabel, { size: 9.5, weight: 600, padX: 18 }) : 0;
  const rankX = leftW - 22 - rankW;

  const cost = data.cost || "";
  const metaTail = [data.activeDays, data.sessions].filter(Boolean).join("  ·  ");

  const input = data.breakdown?.input || "0";
  const output = data.breakdown?.output || "0";
  const cacheRead = data.breakdown?.cacheRead || "0";
  const cacheShare = data.breakdown?.cacheSharePct || "";

  // Slim 3-well tray inside Left Tile (x=22..522 = 500px: 152 + 8 + 152 + 8 + 180)
  const wellY = 104;
  const wellH = 46;
  const wells = [
    { x: 22, w: 152, label: "INPUT", value: input, badge: "" },
    { x: 182, w: 152, label: "OUTPUT", value: output, badge: "" },
    { x: 342, w: 180, label: "CACHE READ", value: cacheRead, badge: cacheShare },
  ];

  const wellsSvg = wells
    .map((w) => {
      let badgeSvg = "";
      if (w.badge) {
        const bw = measurePillWidth(w.badge, { size: 8.5, weight: 600, padX: 11, minWidth: 34 });
        const bx = w.x + w.w - 8 - bw;
        badgeSvg = `
          <rect x="${bx}" y="${wellY + 7}" width="${bw}" height="14.5" rx="7.25" fill="${t.positiveBg}"/>
          ${centeredTextPath(w.badge, { cx: bx + bw / 2, cy: wellY + 14.25, size: 8.5, weight: 600, fill: t.positive })}`;
      }
      return `
        <rect x="${w.x + 0.5}" y="${wellY + 0.5}" width="${w.w - 1}" height="${wellH - 1}" rx="10" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        ${textPath(w.label, { x: w.x + 12, y: wellY + 17, size: 8.5, weight: 600, letterSpacing: 0.95, fill: t.inkTertiary })}
        ${badgeSvg}
        ${textPath(w.value, { x: w.x + 12, y: wellY + 36.5, size: 16, weight: 700, letterSpacing: -0.3, fill: t.inkPrimary })}`;
    })
    .join("");

  // Right Tile: Model Mix + Harnesses
  const barX = rightX + 20;
  const barY = 39;
  const barW = rightW - 40; // 326
  const barH = 7;
  const segGap = 2.2;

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
          : Math.max(4, Math.round((item.pct / barTotal) * usableBarW));
      const clampedW = Math.min(w, remaining);
      const rect = `<rect x="${cursorX.toFixed(1)}" y="${barY}" width="${clampedW.toFixed(1)}" height="${barH}" rx="3.5" fill="${item.color}"/>`;
      cursorX += clampedW + segGap;
      return rect;
    })
    .join("");

  const modelRowsSvg = models
    .map((m, idx) => {
      const ry = 64 + idx * 16.5;
      const color = t.modelPalette[idx % t.modelPalette.length];
      return `
        <circle cx="${barX + 3.5}" cy="${ry - 3.3}" r="3.1" fill="${color}"/>
        ${textPath(m.name, { x: barX + 12, y: ry, size: 10.5, weight: 500, fill: t.inkPrimary })}
        ${textPath(m.pctText, { x: barX + barW, y: ry, size: 10.5, weight: 600, anchor: "end", fill: t.inkSecondary })}`;
    })
    .join("");

  // Compact Harness Chips
  const clients = (data.clients || []).slice(0, 4);
  let chipX = barX;
  const chipY = 131;
  const chipsSvg = clients
    .map((client, idx) => {
      const isPrimary = idx === 0;
      const cw = Math.max(38, Math.ceil(measureText(client, { size: 10, weight: 600 }) + 26));
      if (chipX + cw > W - 16) return "";
      const x = chipX;
      chipX += cw + 6;
      return `
        <rect x="${x + 0.5}" y="${chipY + 0.5}" width="${cw - 1}" height="21" rx="6.5" fill="${t.wellBg}" stroke="${isPrimary ? t.accentPillBorder : t.wellBorder}" stroke-width="1"/>
        <circle cx="${x + 9}" cy="${chipY + 11}" r="2.2" fill="${isPrimary ? t.accent : t.inkTertiary}"/>
        ${textPath(client, { x: x + 16.5, y: chipY + 14.3, size: 10, weight: 600, fill: t.inkPrimary })}`;
    })
    .join("");

  const leftGlow = `
    <ellipse cx="${leftW - 45}" cy="28" rx="180" ry="95" fill="url(#${id}-glow-blue)"/>
    <ellipse cx="${leftW - 120}" cy="14" rx="125" ry="70" fill="url(#${id}-glow-iris)"/>`;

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

  ${bentoTileFrame({ x: 0, y: 0, w: leftW, h: H, id, t, extraFill: leftGlow })}
  ${richTextPaths(
    [
      { text: "AGENT COMPUTE", size: 9, weight: 600, letterSpacing: 1.3, fill: t.accent },
      { text: "·  tokens.ci", dx: 7, size: 9, weight: 500, letterSpacing: 0.2, fill: t.inkTertiary },
    ],
    { x: 22, y: 25 }
  )}
  ${
    rankLabel
      ? `<rect x="${rankX}" y="12.5" width="${rankW}" height="19" rx="9.5" fill="${t.accentPillBg}" stroke="${t.accentPillBorder}" stroke-width="1"/>
         ${centeredTextPath(rankLabel, { cx: rankX + rankW / 2, cy: 22, size: 9.5, weight: 600, fill: t.accent })}`
      : ""
  }

  ${richTextPaths(
    [
      { text: total, size: 39, weight: 700, letterSpacing: -1.4, fill: `url(#${id}-title)` },
      { text: "tokens", dx: 8, size: 14, weight: 500, letterSpacing: -0.15, fill: t.inkSecondary },
    ],
    { x: 21, y: 70 }
  )}
  ${richTextPaths(
    [
      { text: cost, size: 11.5, weight: 600, fill: t.accent },
      ...(metaTail ? [{ text: `·  ${metaTail}`, dx: 7, size: 11.5, weight: 500, fill: t.inkSecondary }] : []),
    ],
    { x: 22, y: 92 }
  )}

  ${wellsSvg}

  ${bentoTileFrame({ x: rightX, y: 0, w: rightW, h: H, id, t })}
  ${textPath("MODEL MIX", { x: barX, y: 25, size: 9, weight: 600, letterSpacing: 1.3, fill: t.inkTertiary })}
  ${textPath(`Top ${models.length}`, { x: barX + barW, y: 25, size: 9.5, weight: 500, anchor: "end", fill: t.inkTertiary })}

  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="3.5" fill="${t.trackBg}"/>
  ${segRects}
  ${modelRowsSvg}

  <line x1="${barX}" y1="122" x2="${barX + barW}" y2="122" stroke="${t.divider}" stroke-opacity="0.55" stroke-width="1"/>
  ${chipsSvg}
</svg>
`;
}
