import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  GUTTER,
  bentoTileDefs,
  bentoTileFrame,
  esc,
  estimatePillWidth,
} from "./theme.mjs";
import { displayPath, measureDisplayWidth } from "./typography.mjs";

/**
 * Compact Developer Impact 2-Tile Apple Bento (840 x 204)
 *   - Left Tile (368 x 204): Lv.87 + ↑8 wk + Body Integ. + crisp 2x3 Apple Health precision bars.
 *   - Right Tile (460 x 204): 84 merged PRs + core-code ratio bar + 3 Spotlight high-star repo rows.
 */
export function renderGhfindBento(t, data) {
  const W = CANVAS_W;
  const H = 204;
  const id = `ghf-${t.name}`;

  const leftW = 368;
  const rightX = leftW + GUTTER; // 380
  const rightW = W - rightX;     // 460

  const score = data.score || "Lv.0";
  const tier = data.tier || "";
  const tierW = tier ? estimatePillWidth(tier, 10.5) : 0;
  const tierX = leftW - 24 - tierW;

  const scoreW = measureDisplayWidth(score, { size: 42, letterSpacing: -1.6 });
  const delta = data.weeklyDelta || "";
  const deltaW = delta ? estimatePillWidth(delta, 10.5, 18) : 0;
  const deltaX = Math.round(23 + scoreW + 12);
  const rankMeta = [data.topPct, data.rankRatio].filter(Boolean).join("  ·  ") || data.rankLine || "";

  // Compact 2x3 Apple Health segmented bars inside Left Tile
  const dims = (data.dimensions || []).slice(0, 6);
  const segCount = 6;
  const segW = 11.5;
  const segH = 6;
  const segGap = 2.8;

  const dimsSvg = dims
    .map((dim, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 24 + col * 164;
      const y = 136 + row * 22;
      const barStart = x + 68;
      const segs = Array.from({ length: segCount }, (_, sIdx) => {
        const filled = sIdx < dim.filled;
        const sx = barStart + sIdx * (segW + segGap);
        return `<rect x="${sx.toFixed(1)}" y="${y - 6.8}" width="${segW}" height="${segH}" rx="3" fill="${filled ? t.accent : t.trackBg}"/>`;
      }).join("");
      return `
        <text x="${x}" y="${y}" font-family="${FONT_TEXT}" font-size="11" font-weight="500" fill="${t.inkSecondary}">${esc(dim.label)}</text>
        ${segs}`;
    })
    .join("");

  // Right Tile: PR hero + compact Spotlight repo list
  const prCount = data.prCount || "0";
  const corePct = typeof data.coreCodePct === "number" ? data.coreCodePct : 88;
  const popText = data.popularPrCount ? `${data.popularPrCount} popular` : "";

  const rowX = rightX + 22;
  const rowW = rightW - 44; // 416
  const rowH = 29;

  const meterX = rightX + 216;
  const meterW = rightW - 238; // 222
  const meterFillW = Math.round((Math.max(4, Math.min(100, corePct)) / 100) * meterW);

  const repos = (data.prRepos || []).slice(0, 3);
  const reposSvg = repos
    .map((repo, idx) => {
      const ry = 88 + idx * (rowH + 6);
      const medal = t.medals[idx] || t.medals[2];
      const parts = String(repo.name || "").split("/");
      const owner = parts.length > 1 ? `${parts[0]}/` : "";
      const name = parts.length > 1 ? parts.slice(1).join("/") : repo.name;
      return `
        <rect x="${rowX + 0.5}" y="${ry + 0.5}" width="${rowW - 1}" height="${rowH - 1}" rx="9.5" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        <rect x="${rowX + 7}" y="${ry + 5.5}" width="24" height="18" rx="6" fill="${medal.bg}" stroke="${medal.border}" stroke-width="0.8"/>
        <text x="${rowX + 19}" y="${ry + 18}" text-anchor="middle" font-family="${FONT_TEXT}" font-size="9.5" font-weight="700" fill="${medal.text}">0${idx + 1}</text>
        <text x="${rowX + 40}" y="${ry + 18.6}" font-family="${FONT_TEXT}" font-size="12" letter-spacing="-0.1"><tspan font-weight="500" fill="${t.inkTertiary}">${esc(owner)}</tspan><tspan font-weight="600" fill="${t.inkPrimary}">${esc(name)}</tspan></text>
        <g transform="translate(${rowX + rowW - 54}, ${ry + 9})">
          <path d="M5.5 0.5l1.48 3 3.31.48-2.4 2.34.57 3.3L5.5 8.06 2.54 9.62l.57-3.3L.71 3.98l3.31-.48z" fill="${medal.star}"/>
        </g>
        <text x="${rowX + rowW - 12}" y="${ry + 18.6}" text-anchor="end" font-family="${FONT_TEXT}" font-size="11.5" font-weight="600" fill="${t.inkPrimary}">${esc(repo.stars)}</text>`;
    })
    .join("");

  const prW = measureDisplayWidth(prCount, { size: 36, letterSpacing: -1.4 });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Developer Impact — ${esc(score)}, ${esc(prCount)} merged PRs">
  <title>Developer Impact — ghfind.com</title>
  <defs>
    ${bentoTileDefs(id, t)}
  </defs>

  <!-- Left Tile: Developer Score -->
  ${bentoTileFrame({ x: 0, y: 0, w: leftW, h: H, id, t })}
  <text x="24" y="31" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">DEVELOPER SCORE</text>
  ${
    tier
      ? `<rect x="${tierX}" y="16" width="${tierW}" height="22" rx="11" fill="${t.accentPillBg}" stroke="${t.accentPillBorder}" stroke-width="1"/>
         <text x="${tierX + tierW / 2}" y="30.6" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.accent}">${esc(tier)}</text>`
      : ""
  }

  ${displayPath(score, { x: 23, y: 83, size: 42, letterSpacing: -1.6, fill: `url(#${id}-title)` })}
  ${
    delta
      ? `<rect x="${deltaX}" y="57" width="${deltaW}" height="21" rx="10.5" fill="${t.positiveBg}"/>
         <text x="${deltaX + deltaW / 2}" y="71.3" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.positive}">${esc(delta)}</text>`
      : ""
  }
  <text x="24" y="106" font-family="${FONT_TEXT}" font-size="11.5" font-weight="500" fill="${t.inkSecondary}">${esc(rankMeta)}</text>
  <line x1="24" y1="118" x2="${leftW - 24}" y2="118" stroke="${t.divider}" stroke-opacity="0.6" stroke-width="1"/>
  ${dimsSvg}

  <!-- Right Tile: Open-Source PR Impact + Landed Projects -->
  ${bentoTileFrame({ x: rightX, y: 0, w: rightW, h: H, id, t })}
  <text x="${rowX}" y="31" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">OPEN-SOURCE IMPACT</text>
  <text x="${W - 22}" y="31" text-anchor="end" font-family="${FONT_TEXT}" font-size="10" font-weight="500" fill="${t.inkTertiary}">ghfind.com</text>

  ${displayPath(prCount, { x: rowX - 1, y: 74, size: 36, letterSpacing: -1.4, fill: `url(#${id}-accent)` })}
  <text x="${(rowX - 1 + prW + 8).toFixed(1)}" y="74" font-family="${FONT_DISPLAY}" font-size="13.5" font-weight="500" letter-spacing="-0.1" fill="${t.inkSecondary}">merged PRs</text>

  <text x="${meterX}" y="58" font-family="${FONT_TEXT}" font-size="11" font-weight="600" fill="${t.inkPrimary}">${corePct}% core code</text>
  <text x="${W - 22}" y="58" text-anchor="end" font-family="${FONT_TEXT}" font-size="10.5" font-weight="500" fill="${t.inkTertiary}">${esc(popText)}</text>
  <rect x="${meterX}" y="67" width="${meterW}" height="7" rx="3.5" fill="${t.trackBg}"/>
  <rect x="${meterX}" y="67" width="${meterFillW}" height="7" rx="3.5" fill="url(#${id}-accent)"/>

  ${reposSvg}
</svg>
`;
}
