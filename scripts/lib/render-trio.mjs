import {
  CANVAS_W,
  FONT_MONO,
  FONT_SANS,
  GUTTER,
  esc,
  measureSansWidth,
  stitchCard,
  stitchInlinePill,
  stitchRingIcon,
} from "./theme.mjs";

/**
 * Stitch Labs 3-Column Equal Bento Grid (840 x 284, three 272px cards, rx=24)
 * Directly mirrors Stitch Loop's bottom 3-card row:
 *   - Card 1 (Developer Score): Lv.87 ring + 6-dimension Stitch vertical capsule bar chart + cursor rule.
 *   - Card 2 (Open-Source):     88% core-code ring + 84 merged PRs + 3 clean Spotlight repo rows.
 *   - Card 3 (GitHub):          A+ rank ring + 4-metric Swiss strip + 2x3 un-squished language tracks.
 */
export function renderTrioBento(t, { ghfind, overview }) {
  const W = CANVAS_W;
  const H = 284;
  const cardW = (W - GUTTER * 2) / 3; // 272
  const c1X = 0;
  const c2X = cardW + GUTTER;          // 284
  const c3X = (cardW + GUTTER) * 2;    // 568

  // ── CARD 1: DEVELOPER SCORE (GHFind) ───────────────────────────────────────
  const score = ghfind?.score || "Lv.0";
  const scoreNum = parseInt(String(score).replace(/\D/g, ""), 10) || 87;
  const scoreProgress = Math.max(0.1, Math.min(0.99, scoreNum / 100));
  const deltaRaw = ghfind?.weeklyDelta || "";
  const deltaText = deltaRaw.replace("↑", "▲ +").toUpperCase();
  const tier = ghfind?.tier || "";
  const topPct = (ghfind?.topPct || "").toUpperCase();
  const rankRatio = ghfind?.rankRatio || "";

  const shieldGlyph = `
    <path d="M 0 -7.8 L 6.4 -5.1 V -0.4 C 6.4 3.8 3.6 6.8 0 8.1 C -3.6 6.8 -6.4 3.8 -6.4 -0.4 V -5.1 Z" stroke="${t.accent}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M -2.7 0.2 L -0.7 2.2 L 3.1 -1.9" stroke="${t.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;

  const scoreW = measureSansWidth(score, 26);
  const tierPill = tier
    ? stitchInlinePill({
        x: Math.round(c1X + 24 + scoreW + 8),
        y: 79,
        text: tier,
        t,
        fontSize: 10.5,
        h: 20,
        padX: 14,
      })
    : { svg: "", w: 0 };

  // Signature Stitch vertical capsule bar chart for the 6 real GHFind dimensions
  const dims = (ghfind?.dimensions || []).slice(0, 6);
  const dimShort = {
    Maturity: "MAT",
    Original: "ORG",
    Contribs: "CNT",
    Ecosystem: "ECO",
    Community: "COM",
    Authentic: "AUT",
  };
  const chartX = c1X + 24;
  const chartY = 148;
  const chartH = 74;
  const barW = 20;
  const barGap = 14;
  const rulerX = chartX + 6 * barW + 5 * barGap + 12; // right-side Stitch vertical reference cursor

  const dimBarsSvg = dims
    .map((d, idx) => {
      const bx = chartX + idx * (barW + barGap);
      const ratio = Math.max(0.15, Math.min(1, (d.filled || 0) / (d.total || 6)));
      const fh = Math.round(ratio * chartH);
      const fy = chartY + (chartH - fh);
      const isPeak = (d.filled || 0) >= (d.total || 6);
      const code = dimShort[d.label] || String(d.label || "").slice(0, 3).toUpperCase();
      return `
        <rect x="${bx}" y="${chartY}" width="${barW}" height="${chartH}" rx="6.5" fill="${t.barTrack}"/>
        <rect x="${bx}" y="${fy}" width="${barW}" height="${fh}" rx="6.5" fill="${isPeak ? t.accent : t.accentMid}"/>
        <text x="${bx + barW / 2}" y="${chartY + chartH + 16}" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="500" fill="${isPeak ? t.inkPrimary : t.inkTertiary}">${esc(code)}</text>`;
    })
    .join("");

  // ── CARD 2: OPEN-SOURCE IMPACT (Merged PRs) ────────────────────────────────
  const prCount = ghfind?.prCount || "0";
  const corePct = typeof ghfind?.coreCodePct === "number" ? ghfind.coreCodePct : 88;
  const popCount = ghfind?.popularPrCount || "0";
  const repos = (ghfind?.prRepos || []).slice(0, 3);

  const mergeGlyph = `
    <circle cx="-4.2" cy="-5.2" r="2.1" stroke="${t.accent}" stroke-width="1.8"/>
    <circle cx="-4.2" cy="5.2" r="2.1" stroke="${t.accent}" stroke-width="1.8"/>
    <circle cx="4.6" cy="2.2" r="2.1" stroke="${t.accent}" stroke-width="1.8"/>
    <line x1="-4.2" y1="-3.1" x2="-4.2" y2="3.1" stroke="${t.accent}" stroke-width="1.8"/>
    <path d="M -4.2 -2.6 C -4.2 1.2 4.6 -1.4 4.6 0.1" stroke="${t.accent}" stroke-width="1.8" stroke-linecap="round"/>`;

  const rowX = c2X + 24;
  const rowW = cardW - 48; // 224
  const rowH = 32;
  const reposSvg = repos
    .map((repo, idx) => {
      const ry = 138 + idx * (rowH + 8);
      const parts = String(repo.name || "").split("/");
      const owner = parts.length > 1 ? `${parts[0]}/` : "";
      const name = parts.length > 1 ? parts.slice(1).join("/") : repo.name;
      return `
        <rect x="${rowX + 0.5}" y="${ry + 0.5}" width="${rowW - 1}" height="${rowH - 1}" rx="10" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
        <text x="${rowX + 11}" y="${ry + 19.5}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" fill="${t.accent}">0${idx + 1}</text>
        <text x="${rowX + 29}" y="${ry + 19.5}" font-family="${FONT_SANS}" font-size="11.2" letter-spacing="-0.1"><tspan font-weight="400" fill="${t.inkTertiary}">${esc(owner)}</tspan><tspan font-weight="500" fill="${t.inkPrimary}">${esc(name)}</tspan></text>
        <text x="${rowX + rowW - 10}" y="${ry + 19.5}" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.inkPrimary}">${esc(repo.stars)}</text>`;
    })
    .join("");

  // ── CARD 3: GITHUB VELOCITY & LANGUAGES ────────────────────────────────────
  const stats = overview?.stats || {};
  const rankLevel = overview?.rankLevel || "A+";
  const rankProgress = Math.max(0.1, Math.min(0.98, overview?.rankProgress || 0.925));
  const contribs = stats.contribs?.value || "0";
  const langs = (overview?.languages || []).slice(0, 6);

  const rankGlyph = `
    <text x="0" y="5" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" font-weight="600" letter-spacing="-0.4" fill="${t.accent}">${esc(rankLevel)}</text>`;

  const stripX = c3X + 24;
  const stripY = 138;
  const stripW = cardW - 48; // 224
  const stripH = 44;
  const stripCellW = stripW / 4; // 56
  const vItems = [
    { val: stats.commits?.value || "0", key: "CMT" },
    { val: stats.stars?.value || "0", key: "STR" },
    { val: stats.prs?.value || "0", key: "PR" },
    { val: stats.issues?.value || "0", key: "ISS" },
  ];

  const stripSvg = vItems
    .map((item, idx) => {
      const x = stripX + idx * stripCellW;
      const cx = x + stripCellW / 2;
      return `
        ${idx > 0 ? `<line x1="${x}" y1="${stripY + 9}" x2="${x}" y2="${stripY + stripH - 9}" stroke="${t.divider}" stroke-width="1"/>` : ""}
        <text x="${cx}" y="${stripY + 21}" text-anchor="middle" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" letter-spacing="-0.3" fill="${t.inkPrimary}">${esc(item.val)}</text>
        <text x="${cx}" y="${stripY + 35}" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" font-weight="500" letter-spacing="0.5" fill="${t.inkTertiary}">${item.key}</text>`;
    })
    .join("");

  // 2x3 un-squished individual-track language meters (strict Stitch two-tone Indigo palette)
  const langGap = 14;
  const langColW = (stripW - langGap) / 2; // 105
  const langsSvg = langs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = stripX + col * (langColW + langGap);
      const ly = 204 + row * 24;
      const pct = Math.max(0, Math.min(100, Number(lang.pct) || 0));
      const fillW = Math.max(6, +((pct / 100) * langColW).toFixed(1));
      const isTop = idx === 0;
      const displayName = lang.name;
      return `
        <text x="${lx}" y="${ly}" font-family="${FONT_SANS}" font-size="10.5" font-weight="${isTop ? 500 : 400}" fill="${isTop ? t.inkPrimary : t.inkSecondary}">${esc(displayName)}</text>
        <text x="${lx + langColW}" y="${ly}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" font-weight="${isTop ? 600 : 500}" fill="${isTop ? t.accent : t.inkTertiary}">${esc(lang.pctText)}</text>
        <rect x="${lx}" y="${ly + 5}" width="${langColW}" height="4.5" rx="2.25" fill="${t.barTrack}"/>
        <rect x="${lx}" y="${ly + 5}" width="${fillW}" height="4.5" rx="2.25" fill="${isTop ? t.accent : t.accentMid}"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Developer Score ${esc(score)}, ${esc(prCount)} merged PRs, GitHub Rank ${esc(rankLevel)}">
  <title>Developer Score, Open-Source Impact &amp; GitHub Overview</title>

  <!-- CARD 1: DEVELOPER SCORE -->
  ${stitchCard({ x: c1X, y: 0, w: cardW, h: H, t })}
  ${stitchRingIcon({ cx: c1X + 44, cy: 44, r: 19, progress: scoreProgress, t, innerSvg: shieldGlyph })}
  ${deltaText ? `<text x="${c1X + cardW - 24}" y="38" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.accent}">${esc(deltaText)}</text>` : ""}

  <text x="${c1X + 24}" y="98" font-family="${FONT_SANS}" font-size="26" font-weight="500" letter-spacing="-0.65" fill="${t.inkPrimary}">${esc(score)}</text>
  ${tierPill.svg}
  <text x="${c1X + 24}" y="117" font-family="${FONT_MONO}" font-size="9.5" font-weight="500" letter-spacing="0.8" fill="${t.accent}">DEVELOPER SCORE / ${esc(topPct)}</text>

  <text x="${rulerX - 5}" y="141" text-anchor="end" font-family="${FONT_MONO}" font-size="8.5" font-weight="500" fill="${t.inkSecondary}">6/6 MAX</text>
  <line x1="${rulerX}" y1="133" x2="${rulerX}" y2="${chartY + chartH}" stroke="${t.ruler}" stroke-width="1.2"/>
  ${dimBarsSvg}

  <text x="${c1X + 24}" y="${H - 18}" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">${esc(rankRatio)}</text>
  <text x="${c1X + cardW - 24}" y="${H - 18}" text-anchor="end" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">GHFIND</text>

  <!-- CARD 2: OPEN-SOURCE IMPACT -->
  ${stitchCard({ x: c2X, y: 0, w: cardW, h: H, t })}
  ${stitchRingIcon({ cx: c2X + 44, cy: 44, r: 19, progress: corePct / 100, t, innerSvg: mergeGlyph })}
  <text x="${c2X + cardW - 24}" y="38" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.accent}">${corePct}% CORE</text>

  <text x="${c2X + 24}" y="98" font-family="${FONT_SANS}" font-size="26" font-weight="500" letter-spacing="-0.65" fill="${t.inkPrimary}">${esc(prCount)} PRs</text>
  <text x="${c2X + 24}" y="117" font-family="${FONT_MONO}" font-size="9.5" font-weight="500" letter-spacing="0.8" fill="${t.accent}">OPEN-SOURCE / ${esc(popCount)} POPULAR</text>

  ${reposSvg}

  <text x="${c2X + 24}" y="${H - 18}" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">SPOTLIGHT REPOS</text>
  <text x="${c2X + cardW - 24}" y="${H - 18}" text-anchor="end" font-family="${FONT_MONO}" font-size="9" font-weight="500" fill="${t.inkTertiary}">STARS ★</text>

  <!-- CARD 3: GITHUB VELOCITY & LANGUAGES -->
  ${stitchCard({ x: c3X, y: 0, w: cardW, h: H, t })}
  ${stitchRingIcon({ cx: c3X + 44, cy: 44, r: 19, progress: rankProgress, t, innerSvg: rankGlyph })}
  <text x="${c3X + cardW - 24}" y="38" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.accent}">${esc(contribs)} REPOS</text>

  <text x="${c3X + 24}" y="98" font-family="${FONT_SANS}" font-size="26" font-weight="500" letter-spacing="-0.65" fill="${t.inkPrimary}">GitHub</text>
  <text x="${c3X + 24}" y="117" font-family="${FONT_MONO}" font-size="9.5" font-weight="500" letter-spacing="0.8" fill="${t.accent}">VELOCITY &amp; LANGUAGES</text>

  <rect x="${stripX + 0.5}" y="${stripY + 0.5}" width="${stripW - 1}" height="${stripH - 1}" rx="11" fill="${t.wellBg}" stroke="${t.wellBorder}" stroke-width="1"/>
  ${stripSvg}
  ${langsSvg}
</svg>
`;
}
