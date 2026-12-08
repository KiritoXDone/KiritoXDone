import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  GUTTER,
  RADIUS_MD,
  RADIUS_XL,
  esc,
  renderM3SegmentedBar,
} from "./theme.mjs";

/**
 * Material 3 Expressive GitHub Overview 3-Tile Bento (840 x 166, rx=28)
 *   - Left Tile (162 x 166): Expressive tertiaryContainer Rank tile with M3 Circular Progress + stop dot.
 *   - Center Tile (336 x 166): surfaceLow 2x2 velocity grid using surfaceHigh nested tiles.
 *   - Right Tile (318 x 166): surfaceLow language spectrum with M3 segmented pill bar + 2x3 legend.
 */
export function renderGithubBento(t, data) {
  const W = CANVAS_W;
  const H = 166;

  const t1W = 162;
  const t2X = t1W + GUTTER; // 174
  const t2W = 336;
  const t3X = t2X + t2W + GUTTER; // 522
  const t3W = W - t3X; // 318

  // Tile 1: M3 Circular Progress Indicator with symmetrical track gap & centered stop dot
  const rCx = t1W / 2; // 81
  const rCy = 96;
  const r = 40;
  const circ = 2 * Math.PI * r;
  const rawProgress = Number(data.rankProgress) || 0.91;
  // Cap active arc at 0.85 so the signature M3 gap & stop indicator always remain legible
  const activeFrac = Math.max(0.14, Math.min(0.85, rawProgress * 0.92));
  const dash = (circ * activeFrac).toFixed(1);
  const activeDeg = activeFrac * 360;
  const stopAngleRad = ((activeDeg / 2 + 90) * Math.PI) / 180;
  const stopX = (r * Math.cos(stopAngleRad)).toFixed(1);
  const stopY = (r * Math.sin(stopAngleRad)).toFixed(1);
  const rankLevel = data.rankLevel || "A+";

  // Tile 2: 2x2 Tonal Activity Cards
  const stats = data.stats || {};
  const vCells = [
    { col: 0, row: 0, label: "COMMITS", val: stats.commits?.value || "0" },
    { col: 1, row: 0, label: "STARS", val: stats.stars?.value || "0" },
    { col: 0, row: 1, label: "PULL REQUESTS", val: stats.prs?.value || "0" },
    { col: 1, row: 1, label: "ISSUES", val: stats.issues?.value || "0" },
  ];
  const cellW = 140;
  const cellH = 48;
  const cellGap = 8;
  const gridX = t2X + 24;
  const gridY = 46;

  const cellsSvg = vCells
    .map((c) => {
      const cx = gridX + c.col * (cellW + cellGap);
      const cy = gridY + c.row * (cellH + cellGap);
      return `
    <rect x="${cx}" y="${cy}" width="${cellW}" height="${cellH}" rx="${RADIUS_MD}" fill="${t.surfaceHigh}"/>
    <text x="${cx + 13}" y="${cy + 18}" font-family="${FONT_TEXT}" font-size="8.5" font-weight="700" letter-spacing="0.8" fill="${t.onSurfaceVariant}">${c.label}</text>
    <text x="${cx + 13}" y="${cy + 39}" font-family="${FONT_DISPLAY}" font-size="19.5" font-weight="700" letter-spacing="-0.4" fill="${t.onSurface}">${esc(c.val)}</text>`;
    })
    .join("");

  const contribsVal = stats.contribs?.value || "0";

  // Tile 3: M3 Segmented Pill Language Bar + 2x3 Legend
  const langs = (data.languages || []).slice(0, 6).map((lang, idx) => ({
    ...lang,
    m3Color:
      t.langColors?.[lang.name] ||
      t.langPalette[idx % t.langPalette.length] ||
      lang.color,
  }));

  const barX = t3X + 24;
  const barY = 48;
  const barW = t3W - 48; // 270
  const langBarSvg = renderM3SegmentedBar({
    x: barX,
    y: barY,
    w: barW,
    h: 10,
    items: langs.map((l) => ({ pct: l.pct || 0, color: l.m3Color })),
    trackBg: t.surfaceHighest,
    gap: 3.5,
    minW: 10,
  });

  const colGap = 16;
  const colW = (barW - colGap) / 2; // 127
  const langRowsSvg = langs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * (colW + colGap);
      const ly = 82 + row * 26;
      return `
    <rect x="${lx}" y="${ly - 8}" width="9" height="9" rx="4.5" fill="${lang.m3Color}"/>
    <text x="${lx + 15}" y="${ly}" font-family="${FONT_TEXT}" font-size="11.5" font-weight="500" fill="${t.onSurface}">${esc(lang.name)}</text>
    <text x="${(lx + colW).toFixed(1)}" y="${ly}" text-anchor="end" font-family="${FONT_TEXT}" font-size="11" font-weight="700" fill="${t.onSurfaceVariant}">${esc(lang.pctText)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="GitHub Overview — Rank ${esc(rankLevel)}, ${esc(stats.commits?.value || "")} commits">
  <title>GitHub Overview — Stats &amp; Languages</title>

  <!-- Tile 1: Expressive tertiaryContainer Rank Card -->
  <rect x="0" y="0" width="${t1W}" height="${H}" rx="${RADIUS_XL}" fill="${t.tertiaryContainer}"/>
  <text x="${rCx}" y="32" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10" font-weight="700" letter-spacing="1" fill="${t.onTertiaryContainer}" fill-opacity="0.75">GITHUB RANK</text>
  <g transform="translate(${rCx}, ${rCy})">
    <circle r="${r}" stroke="${t.onTertiaryContainer}" stroke-opacity="0.14" stroke-width="8.5"/>
    <circle r="${r}" stroke="${t.tertiary}" stroke-width="8.5" stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <circle cx="${stopX}" cy="${stopY}" r="3.4" fill="${t.tertiary}"/>
    <text x="0" y="11" text-anchor="middle" font-family="${FONT_DISPLAY}" font-size="32" font-weight="700" letter-spacing="-1" fill="${t.onTertiaryContainer}">${esc(rankLevel)}</text>
  </g>

  <!-- Tile 2: GitHub Activity -->
  <rect x="${t2X}" y="0" width="${t2W}" height="${H}" rx="${RADIUS_XL}" fill="${t.surfaceLow}"/>
  <text x="${gridX}" y="32" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.onSurfaceVariant}">GITHUB ACTIVITY</text>
  <text x="${t2X + t2W - 24}" y="32" text-anchor="end" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.outline}">${esc(contribsVal)} repos</text>
  ${cellsSvg}

  <!-- Tile 3: Language Spectrum -->
  <rect x="${t3X}" y="0" width="${t3W}" height="${H}" rx="${RADIUS_XL}" fill="${t.surfaceLow}"/>
  <text x="${barX}" y="32" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.onSurfaceVariant}">LANGUAGES</text>
  <text x="${barX + barW}" y="32" text-anchor="end" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.outline}">Top ${langs.length}</text>

  ${langBarSvg}
  ${langRowsSvg}
</svg>
`;
}
