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
 * Refined Developer Impact 2-Tile Apple Bento (920 x 164, rx=16)
 *   - Left Tile (406 x 164): Lv.87 + ↑8 wk + Body Integ. + crisp 2x3 Apple Health bars.
 *   - Right Tile (504 x 164): 84 merged PRs + core-code ratio bar + 3 slim Spotlight repo rows.
 */
export function renderGhfindBento(t, data) {
  const W = CANVAS_W;
  const H = 164;
  const id = `ghf-${t.name}`;

  const leftW = 406;
  const rightX = leftW + GUTTER; // 416
  const rightW = W - rightX;     // 504

  const score = data.score || "Lv.0";
  const tier = data.tier || "";
  const tierW = tier ? measurePillWidth(tier, { size: 9.5, weight: 600, padX: 18 }) : 0;
  const tierX = leftW - 22 - tierW;

  const scoreW = measureText(score, { size: 35, weight: 700, letterSpacing: -1.25 });
  const delta = data.weeklyDelta || "";
  const deltaW = delta ? measurePillWidth(delta, { size: 9.5, weight: 600, padX: 16 }) : 0;
  const deltaX = 21 + Math.ceil(scoreW) + 10;
  const rankMeta = [data.topPct, data.rankRatio].filter(Boolean).join("  ·  ") || data.rankLine || "";

  // Slim 2x3 Apple Health segmented bars inside Left Tile
  const dims = (data.dimensions || []).slice(0, 6);
  const segCount = 6;
  const segW = 13.5;
  const segH = 5;
  const segGap = 2.6;

  const dimsSvg = dims
    .map((dim, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 22 + col * 184;
      const y = 109 + row * 18;
      const barStart = x + 65;
      const segs = Array.from({ length: segCount }, (_, sIdx) => {
        const filled = sIdx < dim.filled;
        const sx = barStart + sIdx * (segW + segGap);
        return `<rect x="${sx.toFixed(1)}" y="${y - 5.8}" width="${segW}" height="${segH}" rx="2.5" fill="${filled ? t.accent : t.trackBg}"/>`;
      }).join("");
      return `
        ${textPath(dim.label, { x, y, size: 10, weight: 500, fill: t.inkSecondary })}
        ${segs}`;
    })
    .join("");

  // Right Tile: PR hero + 3 slim Spotlight repo rows
  const prCount = data.prCount || "0";
  const corePct = typeof data.coreCodePct === "number" ? data.coreCodePct : 88;
  const popText = data.popularPrCount ? `${data.popularPrCount} popular` : "";

  const rowX = rightX + 20;
  const rowW = rightW - 40; // 464
  const rowH = 24;

  const meterX = rightX + 236;
  const meterW = rightW - 256; // 248
  const meterFillW = Math.round((Math.max(4, Math.min(100, corePct)) / 100) * meterW);

  const repos = (data.prRepos || []).slice(0, 3);
  const reposSvg = repos
    .map((repo, idx) => {
      const ry = 71 + idx * (rowH + 5);
      const medal = t.medals[idx] || t.medals[2];
      const parts = String(repo.name || "").split("/");
      const owner = parts.length > 1 ? `${parts[0]}/` : "";
      const name = parts.length > 1 ? parts.slice(1).join("/") : repo.name;
      return `
        <rect x="${rowX + 0.5}" y="${ry + 0.5}" width="${rowW - 1}" height="${rowH - 1}" rx="7.5" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        <rect x="${rowX + 6}" y="${ry + 4}" width="21" height="16" rx="5" fill="${medal.bg}" stroke="${medal.border}" stroke-width="0.75"/>
        ${centeredTextPath(`0${idx + 1}`, { cx: rowX + 16.5, cy: ry + 12, size: 8.5, weight: 700, fill: medal.text })}
        ${richTextPaths(
          [
            ...(owner ? [{ text: owner, size: 11, weight: 500, letterSpacing: -0.1, fill: t.inkTertiary }] : []),
            { text: name, size: 11, weight: 600, letterSpacing: -0.1, fill: t.inkPrimary },
          ],
          { x: rowX + 35, y: ry + 15.6 }
        )}
        <g transform="translate(${rowX + rowW - 49}, ${ry + 7.2}) scale(0.86)">
          <path d="M5.5 0.5l1.48 3 3.31.48-2.4 2.34.57 3.3L5.5 8.06 2.54 9.62l.57-3.3L.71 3.98l3.31-.48z" fill="${medal.star}"/>
        </g>
        ${textPath(repo.stars, { x: rowX + rowW - 10, y: ry + 15.6, size: 10.5, weight: 600, anchor: "end", fill: t.inkPrimary })}`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Developer Impact — ${esc(score)}, ${esc(prCount)} merged PRs">
  <title>Developer Impact — ghfind.com</title>
  <defs>
    ${bentoTileDefs(id, t)}
  </defs>

  ${bentoTileFrame({ x: 0, y: 0, w: leftW, h: H, id, t })}
  ${textPath("DEVELOPER SCORE", { x: 22, y: 25, size: 9, weight: 600, letterSpacing: 1.3, fill: t.inkTertiary })}
  ${
    tier
      ? `<rect x="${tierX}" y="12.5" width="${tierW}" height="19" rx="9.5" fill="${t.accentPillBg}" stroke="${t.accentPillBorder}" stroke-width="1"/>
         ${centeredTextPath(tier, { cx: tierX + tierW / 2, cy: 22, size: 9.5, weight: 600, fill: t.accent })}`
      : ""
  }

  ${textPath(score, { x: 21, y: 65, size: 35, weight: 700, letterSpacing: -1.25, fill: `url(#${id}-title)` })}
  ${
    delta
      ? `<rect x="${deltaX}" y="44" width="${deltaW}" height="18.5" rx="9.25" fill="${t.positiveBg}"/>
         ${centeredTextPath(delta, { cx: deltaX + deltaW / 2, cy: 53.25, size: 9.5, weight: 600, fill: t.positive })}`
      : ""
  }
  ${textPath(rankMeta, { x: 22, y: 84, size: 10.5, weight: 500, fill: t.inkSecondary })}
  <line x1="22" y1="94" x2="${leftW - 22}" y2="94" stroke="${t.divider}" stroke-opacity="0.55" stroke-width="1"/>
  ${dimsSvg}

  ${bentoTileFrame({ x: rightX, y: 0, w: rightW, h: H, id, t })}
  ${textPath("OPEN-SOURCE IMPACT", { x: rowX, y: 25, size: 9, weight: 600, letterSpacing: 1.3, fill: t.inkTertiary })}
  ${textPath("ghfind.com", { x: W - 20, y: 25, size: 9.5, weight: 500, anchor: "end", fill: t.inkTertiary })}

  ${richTextPaths(
    [
      { text: prCount, size: 31, weight: 700, letterSpacing: -1.1, fill: `url(#${id}-accent)` },
      { text: "merged PRs", dx: 7, size: 12, weight: 500, letterSpacing: -0.1, fill: t.inkSecondary },
    ],
    { x: rowX - 1, y: 59 }
  )}

  ${textPath(`${corePct}% core code`, { x: meterX, y: 46, size: 10, weight: 600, fill: t.inkPrimary })}
  ${textPath(popText, { x: W - 20, y: 46, size: 9.5, weight: 500, anchor: "end", fill: t.inkTertiary })}
  <rect x="${meterX}" y="53.5" width="${meterW}" height="6" rx="3" fill="${t.trackBg}"/>
  <rect x="${meterX}" y="53.5" width="${meterFillW}" height="6" rx="3" fill="url(#${id}-accent)"/>

  ${reposSvg}
</svg>
`;
}
