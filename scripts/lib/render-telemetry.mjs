import { textPath, measureText } from './typography.mjs';
import { CANVAS_WIDTH, BENTO_SPINE_X, cardSurfaceDefs, cardFrame, escapeXml } from './theme.mjs';

function fitText(text, maxWidth, style) {
  let str = String(text ?? '');
  if (!str) return '';
  if (measureText(str, style) <= maxWidth) return str;
  while (str.length > 1 && measureText(`${str}…`, style) > maxWidth) {
    str = str.slice(0, -1);
  }
  return `${str.trimEnd()}…`;
}

function launchArrow(xRight, yTop, color) {
  return `<path d="M${xRight - 6.5} ${yTop + 6.5} L${xRight} ${yTop} M${xRight - 5} ${yTop} H${xRight} V${yTop + 5}" stroke="${color}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/**
 * DECK 01 — GitHub Score (Data sourced live from extended stats /api/ghfind)
 * 840 x 218 · 100% Path-Outlined Instrument Serif + Inter + JetBrains Mono
 */
export function renderGhfindCard(g, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 226;
  const spine = BENTO_SPINE_X; // 432
  const id = `monolith-ghfind-${t.name}`;

  const scoreStr = g.score || 'Lv.--';
  const scoreW = measureText(scoreStr, { font: 'serif', size: 52, tracking: -0.6 });
  const deltaX = 26 + scoreW + 10;

  // Architectural tier badge right-aligned against spine - 20
  let tierSvg = '';
  if (g.tier) {
    const tierTxt = g.tier.toUpperCase();
    const tw = Math.ceil(measureText(tierTxt, { font: 'monoSemi', size: 9, tracking: 1.2 })) + 18;
    const tx = spine - 20 - tw;
    tierSvg = `
      <rect x="${tx}" y="63" width="${tw}" height="21" rx="5" fill="${t.accentTint}" fill-opacity="${t.accentTintOpacity}" stroke="${t.accent}" stroke-opacity="0.45" stroke-width="0.85"/>
      ${textPath(tierTxt, { x: tx + tw / 2, y: 76.8, font: 'monoSemi', size: 9, fill: t.accent, tracking: 1.2, align: 'center' })}
    `;
  }

  const rankText = fitText(g.rankLine || '@KiritoXDone', spine - 50, { font: 'sans', size: 11.5 });

  // 6 Braun / Teenage Engineering Precision Gauges (2 cols x 3 rows)
  const dims = (g.dimensions || []).slice(0, 6);
  const gaugesSvg = dims
    .map((dim, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const gx = 26 + col * 204;
      const gy = 152 + row * 24;
      const label = dim.label.toUpperCase();
      const segCount = dim.total || 6;
      const filled = Math.max(0, Math.min(segCount, dim.filled || 0));

      const segs = Array.from({ length: segCount }, (_, s) => {
        const sx = gx + 75 + s * 17;
        const isFilled = s < filled;
        const isTip = isFilled && s === filled - 1;
        const fill = !isFilled
          ? t.segEmpty
          : isTip
            ? t.accent
            : s >= segCount - 2
              ? t.segFillHigh
              : t.segFillMid;
        return `<rect x="${sx}" y="${gy - 6}" width="13.5" height="5.5" rx="1.2" fill="${fill}"/>`;
      }).join('');

      return `
        ${textPath(label, { x: gx, y: gy, font: 'monoMedium', size: 8.5, fill: t.inkSecondary, tracking: 1.1 })}
        ${segs}
      `;
    })
    .join('');

  // Right pane: Open-Source PR Impact
  const rx = spine + 22; // 454
  const rightW = W - 26 - rx; // 360
  let rightPaneSvg = '';

  if (g.prCount) {
    const prW = measureText(g.prCount, { font: 'serif', size: 46, tracking: -0.5 });
    const summaryText = fitText(g.prSummary || 'Merged across open-source repositories', rightW, {
      font: 'sans',
      size: 11.5,
    });

    const repos = (g.prRepos || []).slice(0, 6);
    let chipsSvg = '';

    if (repos.length <= 3) {
      // Full-width architectural spec rows — zero orphan half-row, shows full owner/repo
      const rowH = 24;
      const rowGap = 6;
      chipsSvg = repos
        .map((repo, idx) => {
          const cy = 128 + idx * (rowH + rowGap);
          const idxLabel = String(idx + 1).padStart(2, '0');
          const starsStr = repo.stars || '';
          const starsW = starsStr ? measureText(starsStr, { font: 'monoMedium', size: 9, tracking: 0.4 }) : 0;
          const starGap = starsStr ? 12 : 0;
          const maxRepoW = rightW - 44 - (starsW ? starsW + starGap + 14 : 8);
          const fullName = fitText(repo.name, maxRepoW, { font: 'sansMedium', size: 11 });
          const nameW = measureText(fullName, { font: 'sansMedium', size: 11 });
          const dotStart = rx + 34 + nameW + 10;
          const starCx = rx + rightW - 10 - starsW - 7;
          const starCy = cy + 12;
          const dotEnd = starCx - 10;
          const leader =
            starsStr && dotEnd > dotStart + 10
              ? `<line x1="${dotStart.toFixed(1)}" y1="${cy + 12}" x2="${dotEnd.toFixed(1)}" y2="${cy + 12}" stroke="${t.inkFaint}" stroke-width="0.75" stroke-dasharray="1 3.5" stroke-opacity="0.65"/>`
              : '';
          const starIcon = starsStr
            ? `<path d="M${starCx.toFixed(1)} ${(starCy - 3.6).toFixed(1)} L${(starCx + 1.1).toFixed(1)} ${(starCy - 1.1).toFixed(1)} L${(starCx + 3.6).toFixed(1)} ${starCy.toFixed(1)} L${(starCx + 1.1).toFixed(1)} ${(starCy + 1.1).toFixed(1)} L${starCx.toFixed(1)} ${(starCy + 3.6).toFixed(1)} L${(starCx - 1.1).toFixed(1)} ${(starCy + 1.1).toFixed(1)} L${(starCx - 3.6).toFixed(1)} ${starCy.toFixed(1)} L${(starCx - 1.1).toFixed(1)} ${(starCy - 1.1).toFixed(1)} Z" fill="${idx === 0 ? t.accent : t.inkMuted}"/>`
            : '';

          return `
            <rect x="${rx}" y="${cy}" width="${rightW}" height="${rowH}" rx="5" fill="${t.surfaceSubtle}" fill-opacity="0.65" stroke="${t.hairline}" stroke-width="0.85"/>
            ${textPath(idxLabel, { x: rx + 10, y: cy + 15, font: 'monoSemi', size: 8.5, fill: idx === 0 ? t.accent : t.inkMuted, tracking: 0.8 })}
            ${textPath(fullName, { x: rx + 32, y: cy + 15.5, font: 'sansMedium', size: 11, fill: t.inkPrimary })}
            ${leader}
            ${starIcon}
            ${starsStr ? textPath(starsStr, { x: rx + rightW - 10, y: cy + 15, font: 'monoMedium', size: 9, fill: idx === 0 ? t.accent : t.inkSecondary, tracking: 0.4, align: 'right' }) : ''}
          `;
        })
        .join('');
    } else {
      const chipW = 174;
      const chipH = 25;
      const chipGapX = 12;
      const chipGapY = 8;

      chipsSvg = repos
        .map((repo, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const cx = rx + col * (chipW + chipGapX);
          const cy = 128 + row * (chipH + chipGapY);
          const idxLabel = String(idx + 1).padStart(2, '0');
          const starsStr = repo.stars || '';
          const starsW = starsStr ? measureText(starsStr, { font: 'mono', size: 8.5, tracking: 0.4 }) : 0;
          const maxRepoW = chipW - 34 - (starsW ? starsW + 10 : 8);
          const shortName = fitText(repo.name.includes('/') ? repo.name.split('/').pop() : repo.name, maxRepoW, {
            font: 'sansMedium',
            size: 10.5,
          });

          return `
            <rect x="${cx}" y="${cy}" width="${chipW}" height="${chipH}" rx="5" fill="${t.surfaceSubtle}" fill-opacity="0.7" stroke="${t.hairline}" stroke-width="0.9"/>
            ${textPath(idxLabel, { x: cx + 9, y: cy + 15.5, font: 'monoSemi', size: 8, fill: idx === 0 ? t.accent : t.inkMuted, tracking: 0.8 })}
            ${textPath(shortName, { x: cx + 27, y: cy + 16, font: 'sansMedium', size: 10.5, fill: t.inkPrimary })}
            ${starsStr ? textPath(starsStr, { x: cx + chipW - 9, y: cy + 15.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 0.3, align: 'right' }) : ''}
          `;
        })
        .join('');
    }

    rightPaneSvg = `
      ${textPath('OPEN-SOURCE PR IMPACT', { x: rx, y: 60, font: 'monoMedium', size: 8.5, fill: t.inkMuted, tracking: 1.6 })}
      ${textPath(g.prCount, { x: rx, y: 101, font: 'serif', size: 44, fill: t.inkPrimary, tracking: -0.5, precision: 2 })}
      ${textPath('MERGED PRS', { x: rx + prW + 9, y: 98, font: 'monoMedium', size: 8.5, fill: t.inkMuted, tracking: 1.5 })}
      ${textPath(summaryText, { x: rx, y: 118, font: 'sans', size: 11, fill: t.inkSecondary })}
      ${chipsSvg}
    `;
  } else {
    rightPaneSvg = `
      ${textPath('DEVELOPER PROFILE', { x: rx, y: 63, font: 'monoMedium', size: 8.5, fill: t.inkMuted, tracking: 1.6 })}
      ${textPath(fitText(g.fallbackRight || '@KiritoXDone', rightW, { font: 'sansMedium', size: 13 }), { x: rx, y: 98, font: 'sansMedium', size: 13, fill: t.inkPrimary })}
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="GitHub Score — ${escapeXml(scoreStr)} on ghfind.com">
  <title>GitHub Score — ghfind.com</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
  </defs>

  ${cardFrame(W, H, id, t, 12)}

  <!-- Top telemetry rail -->
  <circle cx="31" cy="21" r="2.4" fill="${t.accent}"/>
  ${textPath('01  ·  GITHUB SCORE  //  GHFIND', { x: 42, y: 24.5, font: 'monoSemi', size: 9, fill: t.inkPrimary, tracking: 1.8 })}
  ${textPath('GHFIND.COM', { x: W - 40, y: 24.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 1.5, align: 'right' })}
  ${launchArrow(W - 26, 17.5, t.inkMuted)}
  <line x1="24" y1="37" x2="${W - 24}" y2="37" stroke="${t.hairline}" stroke-width="0.85"/>

  <!-- Unified Bento Spine -->
  <line x1="${spine}" y1="50" x2="${spine}" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.9"/>

  <!-- Left pane: Score + 6 precision gauges -->
  ${textPath(scoreStr, { x: 26, y: 96, font: 'serif', size: 52, fill: t.inkPrimary, tracking: -0.6, precision: 2 })}
  ${g.weeklyDelta ? textPath(g.weeklyDelta, { x: deltaX, y: 92, font: 'monoSemi', size: 11, fill: t.accent, tracking: 0.4 }) : ''}
  ${tierSvg}
  ${textPath(rankText, { x: 26, y: 118, font: 'sans', size: 11.5, fill: t.inkSecondary })}
  <line x1="26" y1="130" x2="${spine - 20}" y2="130" stroke="${t.hairline}" stroke-width="0.75"/>
  ${gaugesSvg}

  <!-- Right pane -->
  ${rightPaneSvg}
</svg>`;
}

/**
 * DECK 02 — GitHub Overview (Data sourced live from extended stats /api/overview)
 * 840 x 204 · Precision leader-line telemetry matrix + Leica chronograph rank dial + Language spectrum
 */
export function renderOverviewCard(ov, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 204;
  const spine = BENTO_SPINE_X; // 432
  const id = `monolith-overview-${t.name}`;

  // Left sub-column: 5-row telemetry spec matrix with dotted leaders
  const labelMap = {
    stars: 'TOTAL STARS',
    commits: 'ALL-TIME COMMITS',
    prs: 'TOTAL PRS',
    issues: 'TOTAL ISSUES',
    contribs: 'CONTRIBUTED TO',
  };

  const rows = (ov.stats || []).slice(0, 5);
  const rowsSvg = rows
    .map((row, idx) => {
      const y = 72 + idx * 27;
      const lbl = labelMap[row.id] || row.label.toUpperCase();
      const lblW = measureText(lbl, { font: 'monoMedium', size: 9, tracking: 1.2 });
      const valW = measureText(row.value, { font: 'monoSemi', size: 12.5, tracking: 0.2 });
      const dotStart = 38 + lblW + 8;
      const dotEnd = 272 - valW - 10;
      const leader =
        dotEnd > dotStart + 8
          ? `<line x1="${dotStart.toFixed(1)}" y1="${y - 3}" x2="${dotEnd.toFixed(1)}" y2="${y - 3}" stroke="${t.inkFaint}" stroke-width="0.8" stroke-dasharray="1 3.5" stroke-opacity="0.7"/>`
          : '';

      return `
        <rect x="26" y="${y - 6}" width="4" height="4" rx="1" fill="${idx === 0 || idx === 1 ? t.accent : t.inkMuted}"/>
        ${textPath(lbl, { x: 38, y, font: 'monoMedium', size: 9, fill: t.inkSecondary, tracking: 1.2 })}
        ${leader}
        ${textPath(row.value, { x: 272, y: y + 0.5, font: 'monoSemi', size: 12.5, fill: t.inkPrimary, tracking: 0.2, align: 'right' })}
      `;
    })
    .join('');

  // Bespoke Chronograph Rank Dial
  const dCx = 350;
  const dCy = 120;
  const rOuter = 47;
  const rArc = 36;
  const circ = 2 * Math.PI * rArc;
  const prog = Math.max(0.08, Math.min(0.98, ov.rankProgress ?? 0.82));
  const filledArc = prog * circ;
  const endAngle = (-90 + prog * 360) * (Math.PI / 180);
  const endX = (dCx + Math.cos(endAngle) * rArc).toFixed(2);
  const endY = (dCy + Math.sin(endAngle) * rArc).toFixed(2);

  const dialTicks = [];
  for (let i = 0; i < 36; i++) {
    const a = (i * 10 * Math.PI) / 180;
    const isCard = i % 9 === 0;
    const r1 = isCard ? rOuter - 5.5 : rOuter - 3;
    const x1 = (dCx + Math.cos(a) * r1).toFixed(2);
    const y1 = (dCy + Math.sin(a) * r1).toFixed(2);
    const x2 = (dCx + Math.cos(a) * rOuter).toFixed(2);
    const y2 = (dCy + Math.sin(a) * rOuter).toFixed(2);
    dialTicks.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isCard ? t.inkSecondary : t.inkFaint}" stroke-width="${isCard ? 0.95 : 0.65}" stroke-opacity="${isCard ? 0.7 : 0.55}"/>`
    );
  }

  const rankDialSvg = `
    <g aria-label="GitHub Rank ${escapeXml(ov.rankLevel || 'A+')}">
      ${dialTicks.join('\n      ')}
      <circle cx="${dCx}" cy="${dCy}" r="${rArc}" stroke="${t.segEmpty}" stroke-width="2.6"/>
      <circle cx="${dCx}" cy="${dCy}" r="${rArc}" stroke="${t.accent}" stroke-width="2.6" stroke-dasharray="${filledArc.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 ${dCx} ${dCy})"/>
      <circle cx="${endX}" cy="${endY}" r="3.4" fill="${t.accent}"/>
      <circle cx="${endX}" cy="${endY}" r="6.5" fill="${t.accent}" fill-opacity="0.22"/>
      ${textPath(ov.rankLevel || 'A+', { x: dCx, y: dCy + 8, font: 'serif', size: 35, fill: t.inkPrimary, align: 'center', precision: 2 })}
      ${textPath('RANK', { x: dCx, y: dCy + 22, font: 'monoMedium', size: 7.5, fill: t.inkMuted, tracking: 2, align: 'center' })}
    </g>
  `;

  // Right pane: Most Used Languages Spectrum
  const rx = spine + 22; // 454
  const rightW = W - 26 - rx; // 360
  const langs = (ov.languages || []).slice(0, 8);
  const totalPct = Math.max(1, langs.reduce((s, l) => s + (l.pct || 0), 0));

  const barY = 80;
  const barH = 6.5;
  const segGap = 2;
  let cursorX = rx;
  const langBars = [];
  langs.forEach((l, i) => {
    const avail = rx + rightW - cursorX;
    if (avail <= 0) return;
    const rawW = (l.pct / totalPct) * (rightW - segGap * Math.max(0, langs.length - 1));
    const sw = i === langs.length - 1 ? avail : Math.max(4, Math.min(avail, rawW));
    langBars.push(
      `<rect x="${cursorX.toFixed(1)}" y="${barY}" width="${sw.toFixed(1)}" height="${barH}" rx="1.5" fill="${l.color}"/>`
    );
    cursorX += sw + segGap;
  });

  const colW = 172;
  const colGap = 16;
  const rowGap = langs.length > 6 ? 21 : 25;
  const langLegend = langs
    .map((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = rx + col * (colW + colGap);
      const ly = 114 + row * rowGap;
      const name = fitText(l.name, colW - 56, { font: 'sansMedium', size: 11.5 });
      return `
        <rect x="${lx}" y="${ly - 7}" width="5" height="5" rx="1.2" fill="${l.color}"/>
        ${textPath(name, { x: lx + 12, y: ly, font: 'sansMedium', size: 11.5, fill: t.inkPrimary })}
        ${textPath(l.pctText, { x: lx + colW, y: ly, font: 'mono', size: 10, fill: t.inkSecondary, align: 'right' })}
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="GitHub Overview — Rank ${escapeXml(ov.rankLevel || 'A+')}">
  <title>GitHub Overview</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
  </defs>

  ${cardFrame(W, H, id, t, 12)}

  <!-- Top telemetry rail -->
  <circle cx="31" cy="21" r="2.4" fill="${t.accent}"/>
  ${textPath('02  ·  GITHUB OVERVIEW  //  ALL-TIME VELOCITY', { x: 42, y: 24.5, font: 'monoSemi', size: 9, fill: t.inkPrimary, tracking: 1.8 })}
  ${textPath('OWNER · ORG · COLLAB', { x: W - 26, y: 24.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 1.5, align: 'right' })}
  <line x1="24" y1="37" x2="${W - 24}" y2="37" stroke="${t.hairline}" stroke-width="0.85"/>

  <!-- Unified Bento Spine -->
  <line x1="${spine}" y1="50" x2="${spine}" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.9"/>

  <!-- Left pane: Spec rows + chronograph dial -->
  ${rowsSvg}
  ${rankDialSvg}

  <!-- Right pane: Language spectrum -->
  ${textPath('MOST USED LANGUAGES', { x: rx, y: 66, font: 'monoMedium', size: 8.5, fill: t.inkMuted, tracking: 1.6 })}
  ${textPath(`TOP ${langs.length}`, { x: W - 26, y: 66, font: 'mono', size: 8.5, fill: t.inkSecondary, tracking: 1.4, align: 'right' })}
  ${langBars.join('\n  ')}
  ${langLegend}
</svg>`;
}

/**
 * DECK 03 — AI Token Compute (Data sourced live from extended stats /api/tokens)
 * 840 x 194 · Sculptural Serif hero count + Hardware tonal model spectrum
 */
export function renderTokensCard(tk, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 194;
  const spine = BENTO_SPINE_X; // 432
  const id = `monolith-tokens-${t.name}`;

  const totalStr = tk.total || '0';
  const totalW = measureText(totalStr, { font: 'serif', size: 52, tracking: -0.7 });

  let rankSvg = '';
  if (tk.rank) {
    const rw = Math.ceil(measureText(tk.rank, { font: 'monoSemi', size: 10, tracking: 0.8 })) + 18;
    const rxPill = spine - 20 - rw;
    rankSvg = `
      <rect x="${rxPill}" y="61" width="${rw}" height="22" rx="5" fill="${t.accentTint}" fill-opacity="${t.accentTintOpacity}" stroke="${t.accent}" stroke-opacity="0.45" stroke-width="0.85"/>
      ${textPath(tk.rank, { x: rxPill + rw / 2, y: 75.5, font: 'monoSemi', size: 10, fill: t.accent, tracking: 0.8, align: 'center' })}
    `;
  }

  const costStr = tk.cost || '';
  const costW = costStr ? measureText(costStr, { font: 'monoSemi', size: 11, tracking: 0.3 }) : 0;
  const metaText = tk.meta ? (costStr ? `·  ${tk.meta}` : tk.meta) : '';
  const metaFitted = fitText(metaText, spine - 26 - (costW ? costW + 36 : 26), { font: 'mono', size: 9.5, tracking: 0.4 });

  // 3-column breakdown
  const cols = [
    { x: 26, label: 'INPUT', val: tk.breakdown?.input || '—' },
    { x: 162, label: 'OUTPUT', val: tk.breakdown?.output || '—' },
    { x: 292, label: 'CACHE READ', val: tk.breakdown?.cacheRead || '—' },
  ];

  const breakdownSvg = cols
    .map((c, idx) => {
      const div =
        idx > 0
          ? `<line x1="${c.x - 16}" y1="142" x2="${c.x - 16}" y2="174" stroke="${t.hairline}" stroke-width="0.85"/>`
          : '';
      return `
        ${div}
        ${textPath(c.label, { x: c.x, y: 151, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.4 })}
        ${textPath(c.val, { x: c.x, y: 171, font: 'monoSemi', size: 14, fill: t.inkPrimary, tracking: -0.2 })}
      `;
    })
    .join('');

  // Right pane: Top Models tonal spectrum (Signal Vermilion + architectural monochrome scale)
  const rx = spine + 22; // 454
  const rightW = W - 26 - rx; // 360
  const models = [...(tk.models || [])]
    .sort((a, b) => (b.pct || 0) - (a.pct || 0))
    .slice(0, 6);
  const sumPct = models.reduce((s, m) => s + (m.pct || 0), 0);
  const remPct = Math.max(0, 100 - sumPct);

  const barY = 80;
  const barH = 6.5;
  const segGap = 2;
  const barItems = models.map((m, i) => ({
    pct: m.pct || 0,
    color: t.modelPalette[i % t.modelPalette.length],
  }));
  if (remPct > 1.5) {
    barItems.push({ pct: remPct, color: t.segEmpty });
  }

  const barNorm = Math.max(1, barItems.reduce((s, b) => s + b.pct, 0));
  let cursorX = rx;
  const modelBars = [];
  barItems.forEach((b, i) => {
    const avail = rx + rightW - cursorX;
    if (avail <= 0) return;
    const rawW = (b.pct / barNorm) * (rightW - segGap * Math.max(0, barItems.length - 1));
    const sw = i === barItems.length - 1 ? avail : Math.max(4, Math.min(avail, rawW));
    modelBars.push(
      `<rect x="${cursorX.toFixed(1)}" y="${barY}" width="${sw.toFixed(1)}" height="${barH}" rx="1.5" fill="${b.color}"/>`
    );
    cursorX += sw + segGap;
  });

  const colW = 172;
  const colGap = 16;
  const modelLegend = models
    .slice(0, 6)
    .map((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const mx = rx + col * (colW + colGap);
      const my = 114 + row * 23;
      const swatch = t.modelPalette[idx % t.modelPalette.length];
      const name = fitText(m.name, colW - 52, { font: 'sansMedium', size: 11 });
      return `
        <rect x="${mx}" y="${my - 6.5}" width="5" height="5" rx="1.2" fill="${swatch}"/>
        ${textPath(name, { x: mx + 12, y: my, font: 'sansMedium', size: 11, fill: t.inkPrimary })}
        ${m.pctText ? textPath(m.pctText, { x: mx + colW, y: my, font: 'mono', size: 9.5, fill: t.inkSecondary, align: 'right' }) : ''}
      `;
    })
    .join('');

  const clientsRail = tk.clients ? `CLIENTS: ${tk.clients.toUpperCase()}` : 'TOKENS.CI';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="AI Token Compute — ${escapeXml(totalStr)} tokens on tokens.ci">
  <title>AI Token Compute — tokens.ci</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
  </defs>

  ${cardFrame(W, H, id, t, 12)}

  <!-- Top telemetry rail -->
  <path d="M31 17.5 L34.5 21 L31 24.5 L27.5 21 Z" fill="${t.accent}"/>
  ${textPath('03  ·  AI TOKEN COMPUTE  //  TOKENS.CI', { x: 42, y: 24.5, font: 'monoSemi', size: 9, fill: t.inkPrimary, tracking: 1.8 })}
  ${textPath(fitText(clientsRail, 290, { font: 'mono', size: 8.5, tracking: 1.3 }), { x: W - 40, y: 24.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 1.3, align: 'right' })}
  ${launchArrow(W - 26, 17.5, t.inkMuted)}
  <line x1="24" y1="37" x2="${W - 24}" y2="37" stroke="${t.hairline}" stroke-width="0.85"/>

  <!-- Unified Bento Spine -->
  <line x1="${spine}" y1="50" x2="${spine}" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.9"/>

  <!-- Left pane: Hero total + cost + 3-col breakdown -->
  ${textPath(totalStr, { x: 26, y: 95, font: 'serif', size: 52, fill: t.inkPrimary, tracking: -0.7, precision: 2 })}
  ${textPath('TOKENS', { x: 26 + totalW + 9, y: 92, font: 'monoMedium', size: 9, fill: t.inkMuted, tracking: 1.6 })}
  ${rankSvg}

  ${costStr ? textPath(costStr, { x: 26, y: 115, font: 'monoSemi', size: 11, fill: t.accent, tracking: 0.3 }) : ''}
  ${metaFitted ? textPath(metaFitted, { x: costStr ? 26 + costW + 10 : 26, y: 115, font: 'mono', size: 9.5, fill: t.inkSecondary, tracking: 0.4 }) : ''}

  <line x1="26" y1="130" x2="${spine - 20}" y2="130" stroke="${t.hairline}" stroke-width="0.75"/>
  ${breakdownSvg}

  <!-- Right pane: Model distribution -->
  ${textPath('TOP MODELS', { x: rx, y: 66, font: 'monoMedium', size: 8.5, fill: t.inkMuted, tracking: 1.6 })}
  ${tk.updated ? textPath(tk.updated.toUpperCase(), { x: W - 26, y: 66, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.2, align: 'right' }) : ''}
  ${modelBars.join('\n  ')}
  ${modelLegend}
</svg>`;
}
