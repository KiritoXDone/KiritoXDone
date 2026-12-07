import {
  CANVAS_W,
  GUTTER,
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";
import { centeredTextPath, textPath } from "./typography.mjs";

/**
 * Refined GitHub Velocity & Language Spectrum 3-Tile Apple Bento (920 x 134, rx=16)
 *   - Left Tile (146 x 134): Jewel-like Apple Watch Activity Rank Ring (optically centered A+).
 *   - Center Tile (388 x 134): Crisp 2x2 Velocity Wells + contributed repos count.
 *   - Right Tile (366 x 134): macOS Storage Segmented Language Bar + crisp 2x3 legend.
 */
export function renderGithubBento(t, data) {
  const W = CANVAS_W;
  const H = 134;
  const id = `gh-${t.name}`;

  const t1W = 146;
  const t2X = t1W + GUTTER; // 156
  const t2W = 388;
  const t3X = t2X + t2W + GUTTER; // 554 (aligns vertically with Tokens Right Tile spine!)
  const t3W = W - t3X; // 366

  // Tile 1: Watch Activity Ring
  const rCx = t1W / 2; // 73
  const rCy = 78;
  const r = 34;
  const circ = 2 * Math.PI * r;
  const progress = Math.max(0.08, Math.min(0.98, data.rankProgress || 0.91));
  const dash = +(circ * progress).toFixed(1);
  const rankLevel = data.rankLevel || "A+";

  // Tile 2: Slim 2x2 Metrics
  const stats = data.stats || {};
  const vCells = [
    { col: 0, row: 0, label: "COMMITS", val: stats.commits?.value || "0" },
    { col: 1, row: 0, label: "STARS", val: stats.stars?.value || "0" },
    { col: 0, row: 1, label: "PULL REQUESTS", val: stats.prs?.value || "0" },
    { col: 1, row: 1, label: "ISSUES", val: stats.issues?.value || "0" },
  ];
  const cellW = 170;
  const cellH = 38;
  const cellGap = 8;
  const gridX = t2X + 20;
  const gridY = 36;

  const cellsSvg = vCells
    .map((c) => {
      const cx = gridX + c.col * (cellW + cellGap);
      const cy = gridY + c.row * (cellH + cellGap);
      return `
        <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cellW - 1}" height="${cellH - 1}" rx="9.5" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        ${textPath(c.label, { x: cx + 11, y: cy + 14.5, size: 8, weight: 600, letterSpacing: 0.9, fill: t.inkTertiary })}
        ${textPath(c.val, { x: cx + 11, y: cy + 31, size: 16, weight: 700, letterSpacing: -0.3, fill: t.inkPrimary })}`;
    })
    .join("");

  const contribsVal = stats.contribs?.value || "0";

  // Tile 3: macOS Storage Segmented Language Bar + 2x3 Legend
  const langs = (data.languages || []).slice(0, 6);
  const barX = t3X + 20;
  const barY = 39;
  const barW = t3W - 40; // 326
  const barH = 7;
  const segGap = 2.2;
  const langTotal = langs.reduce((a, l) => a + (l.pct || 0), 0) || 100;
  const usableW = barW - Math.max(0, langs.length - 1) * segGap;

  let curX = barX;
  const langSegs = langs
    .map((lang, idx) => {
      const rem = barX + barW - curX;
      const sw =
        idx === langs.length - 1
          ? Math.max(4, rem)
          : Math.max(4, Math.round(((lang.pct || 0) / langTotal) * usableW));
      const clampedW = Math.min(sw, rem);
      const rSvg = `<rect x="${curX.toFixed(1)}" y="${barY}" width="${clampedW.toFixed(1)}" height="${barH}" rx="3.5" fill="${lang.color}"/>`;
      curX += clampedW + segGap;
      return rSvg;
    })
    .join("");

  const colGap = 18;
  const colW = (barW - colGap) / 2; // 154
  const langRows = langs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * (colW + colGap);
      const ly = 68 + row * 21.5;
      return `
        <circle cx="${lx + 3.5}" cy="${ly - 3.2}" r="3.1" fill="${lang.color}"/>
        ${textPath(lang.name, { x: lx + 12, y: ly, size: 10.5, weight: 500, fill: t.inkPrimary })}
        ${textPath(lang.pctText, { x: lx + colW, y: ly, size: 10, weight: 600, anchor: "end", fill: t.inkSecondary })}`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="GitHub Overview — Rank ${esc(rankLevel)}, ${esc(stats.commits?.value || '')} commits">
  <title>GitHub Overview — Stats &amp; Languages</title>
  <defs>
    ${bentoTileDefs(id, t)}
    <linearGradient id="${id}-ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentEnd}"/>
    </linearGradient>
  </defs>

  ${bentoTileFrame({ x: 0, y: 0, w: t1W, h: H, id, t })}
  ${textPath("GITHUB RANK", { x: rCx, y: 25, size: 9, weight: 600, letterSpacing: 1.3, anchor: "middle", fill: t.inkTertiary })}
  <g transform="translate(${rCx}, ${rCy})">
    <circle r="${r}" stroke="${t.trackBg}" stroke-width="7"/>
    <circle r="${r}" stroke="url(#${id}-ring)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    ${centeredTextPath(rankLevel, { cx: 0, cy: 0, size: 26, weight: 700, letterSpacing: -0.7, fill: `url(#${id}-title)` })}
  </g>

  ${bentoTileFrame({ x: t2X, y: 0, w: t2W, h: H, id, t })}
  ${textPath("GITHUB ACTIVITY", { x: gridX, y: 25, size: 9, weight: 600, letterSpacing: 1.3, fill: t.inkTertiary })}
  ${textPath(`${contribsVal} repos contributed`, { x: t2X + t2W - 20, y: 25, size: 9.5, weight: 500, anchor: "end", fill: t.inkTertiary })}
  ${cellsSvg}

  ${bentoTileFrame({ x: t3X, y: 0, w: t3W, h: H, id, t })}
  ${textPath("LANGUAGES", { x: barX, y: 25, size: 9, weight: 600, letterSpacing: 1.3, fill: t.inkTertiary })}
  ${textPath(`Top ${langs.length}`, { x: barX + barW, y: 25, size: 9.5, weight: 500, anchor: "end", fill: t.inkTertiary })}

  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="3.5" fill="${t.trackBg}"/>
  ${langSegs}
  ${langRows}
</svg>
`;
}
