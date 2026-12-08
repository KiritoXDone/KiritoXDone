import {
  CANVAS_W,
  FONT_DISPLAY,
  FONT_TEXT,
  GUTTER,
  RADIUS_XL,
  esc,
  estimatePillWidth,
  measureLabelWidth,
} from "./theme.mjs";

/**
 * Material 3 Expressive Developer Impact 2-Tile Bento (840 x 210, rx=28)
 *   - Left Tile (368 x 210): Score + weekly tertiaryContainer delta + tier badge + 2x3 tonal pill bars.
 *   - Right Tile (460 x 210): Merged PRs + M3 linear progress indicator with gap & stop dot +
 *     3 repo rows with #1 spotlighted in primaryContainer.
 */
export function renderGhfindBento(t, data) {
  const W = CANVAS_W;
  const H = 210;

  const leftW = 368;
  const rightX = leftW + GUTTER; // 380
  const rightW = W - rightX; // 460

  const score = data.score || "Lv.0";
  const tier = data.tier || "";
  const tierW = tier ? estimatePillWidth(tier, 10.5, 24) : 0;
  const tierX = leftW - 24 - tierW;

  const delta = data.weeklyDelta || "";
  const deltaW = delta ? estimatePillWidth(delta, 10.5, 20) : 0;
  const deltaX = score.length >= 6 ? 156 : 138;
  const rankMeta =
    [data.topPct, data.rankRatio].filter(Boolean).join(" · ") ||
    data.rankLine ||
    "";

  // 2x3 M3 Tonal Pill Bars
  const dims = (data.dimensions || []).slice(0, 6);
  const segCount = 6;
  const dimsSvg = dims
    .map((dim, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 24 + col * 164;
      const y = 140 + row * 22;
      const bx = x + 68;
      const segs = Array.from({ length: segCount }, (_, sIdx) => {
        const filled = sIdx < dim.filled;
        const sx = bx + sIdx * 14.5;
        return `<rect x="${sx.toFixed(1)}" y="${y - 7}" width="11.5" height="6.5" rx="3.25" fill="${filled ? t.primary : t.surfaceHighest}"/>`;
      }).join("");
      return `
    <text x="${x}" y="${y}" font-family="${FONT_TEXT}" font-size="11" font-weight="500" fill="${t.onSurfaceVariant}">${esc(dim.label)}</text>
    ${segs}`;
    })
    .join("");

  // Right Tile: PR hero + M3 Linear Progress Indicator (gap + stop dot) + Top 3 repos
  const prCount = data.prCount || "0";
  const corePct = typeof data.coreCodePct === "number" ? data.coreCodePct : 88;
  const popText = data.popularPrCount ? `${data.popularPrCount} popular` : "";

  const rowX = rightX + 24;
  const rowW = rightW - 48; // 412

  const meterX = rightX + 216;
  const meterW = rightW - 240; // 220
  const clampedPct = Math.max(0.08, Math.min(0.92, corePct / 100));
  const gapPx = 5;
  const activeW = Math.max(10, Math.round(meterW * clampedPct) - gapPx / 2);
  const inactX = meterX + activeW + gapPx;
  const inactW = Math.max(8, meterX + meterW - inactX);

  const repos = (data.prRepos || []).slice(0, 3);
  const reposSvg = repos
    .map((repo, idx) => {
      const ry = 90 + idx * 36;
      const parts = String(repo.name || "").split("/");
      const owner = parts.length > 1 ? `${parts[0]}/` : "";
      const name = parts.length > 1 ? parts.slice(1).join("/") : repo.name;
      const isTop = idx === 0;

      const rowBg = isTop ? t.primaryContainer : t.surfaceLowest;
      const rowOp = isTop ? "1" : "0.88";
      const badgeBg = isTop ? t.primary : t.surfaceHigh;
      const badgeFg = isTop ? t.onPrimary : t.onSurfaceVariant;
      const ownerFg = isTop ? t.onPrimaryContainer : t.onSurfaceVariant;
      const ownerOp = isTop ? "0.72" : "1";
      const nameFg = isTop ? t.onPrimaryContainer : t.onSurface;
      const starBg = isTop ? t.onPrimaryContainer : t.surfaceHigh;
      const starBgOp = isTop ? "0.12" : "1";
      const starFg = isTop ? t.onPrimaryContainer : t.onSurface;

      const starLabel = `★ ${repo.stars || ""}`;
      const starW = Math.max(54, measureLabelWidth(starLabel, 10.5) + 18);
      const starX = rowX + rowW - starW - 6;

      return `
    <rect x="${rowX}" y="${ry}" width="${rowW}" height="30" rx="15" fill="${rowBg}" fill-opacity="${rowOp}"/>
    <rect x="${rowX + 5}" y="${ry + 4}" width="26" height="22" rx="11" fill="${badgeBg}"/>
    <text x="${rowX + 18}" y="${ry + 18.5}" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10" font-weight="700" fill="${badgeFg}">0${idx + 1}</text>
    <text x="${rowX + 40}" y="${ry + 19}" font-family="${FONT_TEXT}" font-size="12" fill="${nameFg}"><tspan font-weight="500" fill="${ownerFg}" fill-opacity="${ownerOp}">${esc(owner)}</tspan><tspan font-weight="700">${esc(name)}</tspan></text>
    <rect x="${starX}" y="${ry + 5}" width="${starW}" height="20" rx="10" fill="${starBg}" fill-opacity="${starBgOp}"/>
    <text x="${(starX + starW / 2).toFixed(1)}" y="${ry + 18.5}" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" fill="${starFg}">${esc(starLabel)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Developer Impact — ${esc(score)}, ${esc(prCount)} merged PRs">
  <title>Developer Impact — ghfind.com</title>

  <!-- Left Tile: Developer Score -->
  <rect x="0" y="0" width="${leftW}" height="${H}" rx="${RADIUS_XL}" fill="${t.surfaceLow}"/>
  <text x="24" y="33" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.onSurfaceVariant}">DEVELOPER SCORE</text>
  ${
    tier
      ? `<rect x="${tierX}" y="17" width="${tierW}" height="24" rx="12" fill="${t.secondaryContainer}"/>
  <text x="${(tierX + tierW / 2).toFixed(1)}" y="32.5" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" fill="${t.onSecondaryContainer}">${esc(tier)}</text>`
      : ""
  }

  <text x="23" y="85" font-family="${FONT_DISPLAY}" font-size="44" font-weight="700" letter-spacing="-1.6" fill="${t.onSurface}">${esc(score)}</text>
  ${
    delta
      ? `<rect x="${deltaX}" y="58" width="${deltaW}" height="23" rx="11.5" fill="${t.tertiaryContainer}"/>
  <text x="${(deltaX + deltaW / 2).toFixed(1)}" y="73.2" text-anchor="middle" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" fill="${t.onTertiaryContainer}">${esc(delta)}</text>`
      : ""
  }
  <text x="24" y="109" font-family="${FONT_TEXT}" font-size="12" font-weight="500" fill="${t.onSurfaceVariant}">${esc(rankMeta)}</text>
  ${dimsSvg}

  <!-- Right Tile: Open-Source PR Impact -->
  <rect x="${rightX}" y="0" width="${rightW}" height="${H}" rx="${RADIUS_XL}" fill="${t.surfaceMid}"/>
  <text x="${rowX}" y="33" font-family="${FONT_TEXT}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.onSurfaceVariant}">OPEN-SOURCE IMPACT</text>
  <text x="${W - 24}" y="33" text-anchor="end" font-family="${FONT_TEXT}" font-size="10.5" font-weight="600" fill="${t.outline}">ghfind.com</text>

  <text x="${rowX - 1}" y="75" font-family="${FONT_DISPLAY}" font-size="38" font-weight="700" letter-spacing="-1.4" fill="${t.primary}">${esc(prCount)}<tspan dx="8" font-size="13.5" font-weight="600" letter-spacing="0" fill="${t.onSurfaceVariant}">merged PRs</tspan></text>

  <text x="${meterX}" y="58" font-family="${FONT_TEXT}" font-size="11" font-weight="700" fill="${t.onSurface}">${corePct}% core code</text>
  <text x="${W - 24}" y="58" text-anchor="end" font-family="${FONT_TEXT}" font-size="10.5" font-weight="500" fill="${t.onSurfaceVariant}">${esc(popText)}</text>

  <!-- M3 Spec Linear Indicator with Gap & Stop Dot -->
  <rect x="${meterX}" y="67" width="${activeW}" height="8" rx="4" fill="${t.primary}"/>
  <rect x="${inactX}" y="67" width="${inactW}" height="8" rx="4" fill="${t.surfaceHighest}"/>
  <circle cx="${meterX + meterW - 4}" cy="71" r="2.3" fill="${t.primary}"/>

  ${reposSvg}
</svg>
`;
}
