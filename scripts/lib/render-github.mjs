import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  GUTTER,
  bentoTileDefs,
  bentoTileFrame,
  esc,
} from "./theme.mjs";

/**
 * Compact GitHub Velocity & Language Spectrum 3-Tile Apple Bento (840 x 162)
 *   - Left Tile (158 x 162): Apple Watch Activity Rank Ring (A+).
 *   - Center Tile (338 x 162): Compact 2x2 Velocity Wells + repos contributed count.
 *   - Right Tile (320 x 162): macOS Storage Segmented Language Bar + crisp 2x3 legend.
 */
export function renderGithubBento(t, data) {
  const W = CANVAS_W;
  const H = 162;
  const id = `gh-${t.name}`;

  const t1W = 158;
  const t2X = t1W + GUTTER; // 170
  const t2W = 338;
  const t3X = t2X + t2W + GUTTER; // 520
  const t3W = W - t3X; // 320

  // Tile 1: Watch Activity Ring
  const rCx = t1W / 2; // 79
  const rCy = 94;
  const r = 42;
  const circ = 2 * Math.PI * r;
  const progress = Math.max(0.08, Math.min(0.98, data.rankProgress || 0.91));
  const dash = +(circ * progress).toFixed(1);
  const rankLevel = data.rankLevel || "A+";

  // Tile 2: Compact 2x2 Metrics
  const stats = data.stats || {};
  const vCells = [
    { col: 0, row: 0, label: "COMMITS", val: stats.commits?.value || "0" },
    { col: 1, row: 0, label: "STARS", val: stats.stars?.value || "0" },
    { col: 0, row: 1, label: "PULL REQUESTS", val: stats.prs?.value || "0" },
    { col: 1, row: 1, label: "ISSUES", val: stats.issues?.value || "0" },
  ];
  const cellW = 143;
  const cellH = 46;
  const cellGap = 8;
  const gridX = t2X + 22;
  const gridY = 44;

  const cellsSvg = vCells
    .map((c) => {
      const cx = gridX + c.col * (cellW + cellGap);
      const cy = gridY + c.row * (cellH + cellGap);
      return `
        <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cellW - 1}" height="${cellH - 1}" rx="11" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        <text x="${cx + 12}" y="${cy + 17.5}" font-family="${FONT_TEXT}" font-size="8.5" font-weight="600" letter-spacing="1" fill="${t.inkTertiary}">${c.label}</text>
        <text x="${cx + 12}" y="${cy + 37.5}" font-family="${FONT_DISPLAY}" font-size="19" font-weight="700" letter-spacing="-0.45" fill="${t.inkPrimary}">${esc(c.val)}</text>`;
    })
    .join("");

  const contribsVal = stats.contribs?.value || "0";

  // Tile 3: macOS Storage Segmented Language Bar + 2x3 Legend
  const langs = (data.languages || []).slice(0, 6);
  const barX = t3X + 22;
  const barY = 47;
  const barW = t3W - 44; // 276
  const barH = 9;
  const segGap = 2.5;
  const langTotal = langs.reduce((a, l) => a + (l.pct || 0), 0) || 100;
  const usableW = barW - Math.max(0, langs.length - 1) * segGap;

  let curX = barX;
  const langSegs = langs
    .map((lang, idx) => {
      const rem = barX + barW - curX;
      const sw =
        idx === langs.length - 1
          ? Math.max(4, rem)
          : Math.max(5, Math.round(((lang.pct || 0) / langTotal) * usableW));
      const clampedW = Math.min(sw, rem);
      const rSvg = `<rect x="${curX.toFixed(1)}" y="${barY}" width="${clampedW.toFixed(1)}" height="${barH}" rx="4" fill="${lang.color}"/>`;
      curX += clampedW + segGap;
      return rSvg;
    })
    .join("");

  const colGap = 16;
  const colW = (barW - colGap) / 2; // 130
  const langRows = langs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * (colW + colGap);
      const ly = 80 + row * 26;
      return `
        <circle cx="${lx + 4}" cy="${ly - 3.6}" r="3.6" fill="${lang.color}"/>
        <text x="${lx + 13}" y="${ly}" font-family="${FONT_TEXT}" font-size="11.5" font-weight="500" fill="${t.inkPrimary}">${esc(lang.name)}</text>
        <text x="${lx + colW}" y="${ly}" text-anchor="end" font-family="${FONT_TEXT}" font-size="11" font-weight="600" fill="${t.inkSecondary}">${esc(lang.pctText)}</text>`;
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

  <!-- Tile 1: Watch Activity Ring -->
  ${bentoTileFrame({ x: 0, y: 0, w: t1W, h: H, id, t })}
  <text x="${rCx}" y="30" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">GITHUB RANK</text>
  <g transform="translate(${rCx}, ${rCy})">
    <circle r="${r}" stroke="${t.trackBg}" stroke-width="8.5"/>
    <circle r="${r}" stroke="url(#${id}-ring)" stroke-width="8.5" stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <text x="0" y="6" text-anchor="middle" font-family="${FONT_DISPLAY}" font-size="29" font-weight="700" letter-spacing="-1" fill="url(#${id}-title)">${esc(rankLevel)}</text>
    <text x="0" y="21" text-anchor="middle" font-family="${FONT_TEXT}" font-size="8.5" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">STANDING</text>
  </g>

  <!-- Tile 2: Velocity Grid -->
  ${bentoTileFrame({ x: t2X, y: 0, w: t2W, h: H, id, t })}
  <text x="${gridX}" y="30" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">GITHUB ACTIVITY</text>
  <text x="${t2X + t2W - 22}" y="30" text-anchor="end" font-family="${FONT_TEXT}" font-size="10" font-weight="500" fill="${t.inkTertiary}">${esc(contribsVal)} repos contributed</text>
  ${cellsSvg}

  <!-- Tile 3: Language Spectrum -->
  ${bentoTileFrame({ x: t3X, y: 0, w: t3W, h: H, id, t })}
  <text x="${barX}" y="30" font-family="${FONT_TEXT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.inkTertiary}">LANGUAGES</text>
  <text x="${barX + barW}" y="30" text-anchor="end" font-family="${FONT_TEXT}" font-size="10" font-weight="500" fill="${t.inkTertiary}">Top ${langs.length}</text>

  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="4.5" fill="${t.trackBg}"/>
  ${langSegs}
  ${langRows}
</svg>
`;
}
