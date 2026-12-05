import { textPath, measureText } from './typography.mjs';
import { CANVAS_WIDTH, BENTO_SPINE_X, cardSurfaceDefs, cardFrame, escapeXml } from './theme.mjs';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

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

function formatCompactNum(num) {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return String(Math.round(num));
}

function compactMoney(costStr) {
  if (!costStr) return '';
  const n = parseFloat(String(costStr).replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(n)) return costStr;
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${Math.round(n)}`;
}

function parseMetaParts(meta = '') {
  const activeMatch = meta.match(/(\d+d)\s*active/i);
  const sessMatch = meta.match(/([\d.,]+[KMB]?)\s*sessions/i);
  return {
    activeDays: activeMatch ? `${activeMatch[1].toUpperCase()} ACTIVE` : 'LIVE',
    sessions: sessMatch ? sessMatch[1].toUpperCase() : '—',
  };
}

function movingAverage(arr, radius = 2) {
  return arr.map((_, i) => {
    let sum = 0;
    let count = 0;
    for (let j = Math.max(0, i - radius); j <= Math.min(arr.length - 1, i + radius); j++) {
      sum += arr[j];
      count++;
    }
    return sum / count;
  });
}

function catmullRomPath(points) {
  if (points.length < 2) return '';
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * DECK 01 — GitHub Score (Data sourced live from extended stats /api/ghfind)
 * Archetype: Sculptural Level + 6-Dim Braun LED Gauges + Architectural PR Impact Index
 */
export function renderGhfindCard(g, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 226;
  const spine = BENTO_SPINE_X; // 432
  const id = `monolith-ghfind-${t.name}`;

  const scoreStr = g.score || 'Lv.--';
  const scoreW = measureText(scoreStr, { font: 'serif', size: 52, tracking: -0.6 });
  const deltaX = 26 + scoreW + 10;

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

  // 6 Braun / Teenage Engineering Precision Gauges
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
      const rowH = 24;
      const rowGap = 6;
      const hasAnyPrs = repos.some((r) => typeof r.prs === 'number' && r.prs > 0);
      // Fixed tabular right-rail alignment across all rows:
      // [PR count right-aligned at prRightX]  |  [✦ star right-aligned at starRightX]
      const starRightX = rx + rightW - 10; // 804
      const dividerX = starRightX - 49; // 755
      const prRightX = dividerX - 9; // 746

      chipsSvg = repos
        .map((repo, idx) => {
          const cy = 128 + idx * (rowH + rowGap);
          const idxLabel = String(idx + 1).padStart(2, '0');
          const starsStr = repo.stars || '';
          const starsW = starsStr ? measureText(starsStr, { font: 'monoMedium', size: 8.8, tracking: 0.3 }) : 0;
          const prStr = typeof repo.prs === 'number' && repo.prs > 0 ? `${repo.prs} PR${repo.prs === 1 ? '' : 's'}` : '';
          const prW = prStr ? measureText(prStr, { font: 'monoSemi', size: 8.8, tracking: 0.3 }) : 0;

          const rightBlockStart = hasAnyPrs
            ? prStr
              ? prRightX - prW
              : dividerX
            : starsStr
              ? starRightX - starsW - 14
              : starRightX;

          const maxRepoW = rightBlockStart - 16 - (rx + 32);
          const fullName = fitText(repo.name, maxRepoW, { font: 'sansMedium', size: 10.8 });
          const hasSlash = fullName.includes('/');
          let repoTextSvg = '';
          let nameW = 0;
          if (hasSlash) {
            const slashIdx = fullName.lastIndexOf('/');
            const ownerPart = fullName.slice(0, slashIdx + 1);
            const repoPart = fullName.slice(slashIdx + 1);
            const ownerW = measureText(ownerPart, { font: 'sans', size: 10.2 });
            const repoW = measureText(repoPart, { font: 'sansSemi', size: 10.8 });
            repoTextSvg = `
              ${textPath(ownerPart, { x: rx + 32, y: cy + 15.5, font: 'sans', size: 10.2, fill: t.inkMuted })}
              ${textPath(repoPart, { x: rx + 32 + ownerW + 0.8, y: cy + 15.5, font: 'sansSemi', size: 10.8, fill: t.inkPrimary })}
            `;
            nameW = ownerW + repoW + 1;
          } else {
            repoTextSvg = textPath(fullName, { x: rx + 32, y: cy + 15.5, font: 'sansSemi', size: 10.8, fill: t.inkPrimary });
            nameW = measureText(fullName, { font: 'sansSemi', size: 10.8 });
          }

          const dotStart = rx + 34 + nameW + 9;
          const dotEnd = rightBlockStart - 9;
          const leader =
            dotEnd > dotStart + 8
              ? `<line x1="${dotStart.toFixed(1)}" y1="${cy + 12}" x2="${dotEnd.toFixed(1)}" y2="${cy + 12}" stroke="${t.inkFaint}" stroke-width="0.75" stroke-dasharray="1 3.5" stroke-opacity="0.62"/>`
              : '';

          const starCx = starRightX - starsW - 7;
          const starCy = cy + 12;
          const starIcon = starsStr
            ? `<path d="M${starCx.toFixed(1)} ${(starCy - 3.4).toFixed(1)} L${(starCx + 1.0).toFixed(1)} ${(starCy - 1.0).toFixed(1)} L${(starCx + 3.4).toFixed(1)} ${starCy.toFixed(1)} L${(starCx + 1.0).toFixed(1)} ${(starCy + 1.0).toFixed(1)} L${starCx.toFixed(1)} ${(starCy + 3.4).toFixed(1)} L${(starCx - 1.0).toFixed(1)} ${(starCy + 1.0).toFixed(1)} L${(starCx - 3.4).toFixed(1)} ${starCy.toFixed(1)} L${(starCx - 1.0).toFixed(1)} ${(starCy - 1.0).toFixed(1)} Z" fill="${idx === 0 ? t.accent : t.inkMuted}"/>`
            : '';

          const prDivider =
            prStr && starsStr
              ? `<line x1="${dividerX}" y1="${cy + 6.5}" x2="${dividerX}" y2="${cy + 17.5}" stroke="${t.hairline}" stroke-width="0.9"/>`
              : '';

          return `
            <rect x="${rx}" y="${cy}" width="${rightW}" height="${rowH}" rx="5" fill="${t.surfaceSubtle}" fill-opacity="0.65" stroke="${t.hairline}" stroke-width="0.85"/>
            ${textPath(idxLabel, { x: rx + 10, y: cy + 15, font: 'monoSemi', size: 8.5, fill: idx === 0 ? t.accent : t.inkMuted, tracking: 0.8 })}
            ${repoTextSvg}
            ${leader}
            ${prStr ? textPath(prStr, { x: prRightX, y: cy + 15, font: 'monoSemi', size: 8.8, fill: idx === 0 ? t.accent : t.inkPrimary, tracking: 0.3, align: 'right' }) : ''}
            ${prDivider}
            ${starIcon}
            ${starsStr ? textPath(starsStr, { x: starRightX, y: cy + 15, font: 'monoMedium', size: 8.8, fill: t.inkSecondary, tracking: 0.3, align: 'right' }) : ''}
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

  <circle cx="31" cy="21" r="2.4" fill="${t.accent}"/>
  ${textPath('01  ·  GITHUB SCORE  //  GHFIND', { x: 42, y: 24.5, font: 'monoSemi', size: 9, fill: t.inkPrimary, tracking: 1.8 })}
  ${textPath('GHFIND.COM', { x: W - 40, y: 24.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 1.5, align: 'right' })}
  ${launchArrow(W - 26, 17.5, t.inkMuted)}
  <line x1="24" y1="37" x2="${W - 24}" y2="37" stroke="${t.hairline}" stroke-width="0.85"/>

  <line x1="${spine}" y1="50" x2="${spine}" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.9"/>

  ${textPath(scoreStr, { x: 26, y: 96, font: 'serif', size: 52, fill: t.inkPrimary, tracking: -0.6, precision: 2 })}
  ${g.weeklyDelta ? textPath(g.weeklyDelta, { x: deltaX, y: 92, font: 'monoSemi', size: 11, fill: t.accent, tracking: 0.4 }) : ''}
  ${tierSvg}
  ${textPath(rankText, { x: 26, y: 118, font: 'sans', size: 11.5, fill: t.inkSecondary })}
  <line x1="26" y1="130" x2="${spine - 20}" y2="130" stroke="${t.hairline}" stroke-width="0.75"/>
  ${gaugesSvg}

  ${rightPaneSvg}
</svg>`;
}

/**
 * DECK 02 — GitHub Overview (Stats & Languages from extended stats /api/overview
 *            + 90-Day Contribution Velocity Oscilloscope Line Chart)
 * 840 x 304 · Archetype: 4 KPIs + Chronograph Rank Dial + Smooth Area/Line Oscilloscope + Language Strip
 */
export function renderOverviewCard(ov, githubDaily, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 304;
  const id = `monolith-overview-${t.name}`;

  const statMap = Object.fromEntries((ov.stats || []).map((s) => [s.id, s.value]));
  const kpis = [
    { value: statMap.stars || '—', label: 'TOTAL STARS', sub: 'owner · org · collab', accent: false },
    { value: statMap.commits || '—', label: 'ALL-TIME COMMITS', sub: 'all repositories', accent: false },
    { value: statMap.prs || '—', label: 'TOTAL PRS', sub: `${statMap.contribs || '—'} repos contributed`, accent: false },
    { value: statMap.issues || '—', label: 'TOTAL ISSUES', sub: 'opened & tracked', accent: false },
  ];

  const kpiSvg = kpis
    .map((k, idx) => {
      const colX = 26 + idx * 168;
      const divider =
        idx > 0
          ? `<line x1="${colX - 16}" y1="50" x2="${colX - 16}" y2="112" stroke="${t.hairline}" stroke-width="0.85"/>`
          : '';
      return `
      ${divider}
      ${textPath(k.value, { x: colX, y: 85, font: 'serif', size: 42, fill: k.accent ? t.accent : t.inkPrimary, tracking: -0.5, precision: 2 })}
      ${textPath(k.label, { x: colX, y: 102, font: 'monoMedium', size: 8, fill: t.inkMuted, tracking: 1.4 })}
      ${textPath(k.sub, { x: colX, y: 116, font: 'sans', size: 10, fill: t.inkSecondary })}
      `;
    })
    .join('');

  // Compact Leica Chronograph Rank Dial on far right
  const dCx = 762;
  const dCy = 84;
  const rOuter = 36;
  const rArc = 27.5;
  const circ = 2 * Math.PI * rArc;
  const prog = Math.max(0.08, Math.min(0.98, ov.rankProgress ?? 0.91));
  const filledArc = prog * circ;
  const endAngle = (-90 + prog * 360) * (Math.PI / 180);
  const endX = (dCx + Math.cos(endAngle) * rArc).toFixed(2);
  const endY = (dCy + Math.sin(endAngle) * rArc).toFixed(2);

  const dialTicks = [];
  for (let i = 0; i < 36; i++) {
    const a = (i * 10 * Math.PI) / 180;
    const isCard = i % 9 === 0;
    const r1 = isCard ? rOuter - 4.5 : rOuter - 2.5;
    dialTicks.push(
      `<line x1="${(dCx + Math.cos(a) * r1).toFixed(2)}" y1="${(dCy + Math.sin(a) * r1).toFixed(2)}" x2="${(dCx + Math.cos(a) * rOuter).toFixed(2)}" y2="${(dCy + Math.sin(a) * rOuter).toFixed(2)}" stroke="${isCard ? t.inkSecondary : t.inkFaint}" stroke-width="${isCard ? 0.9 : 0.6}" stroke-opacity="${isCard ? 0.72 : 0.55}"/>`
    );
  }

  const rankDialSvg = `
    <line x1="696" y1="50" x2="696" y2="112" stroke="${t.hairline}" stroke-width="0.85"/>
    <g aria-label="GitHub Rank ${escapeXml(ov.rankLevel || 'A+')}">
      ${dialTicks.join('\n      ')}
      <circle cx="${dCx}" cy="${dCy}" r="${rArc}" stroke="${t.segEmpty}" stroke-width="2.3"/>
      <circle cx="${dCx}" cy="${dCy}" r="${rArc}" stroke="${t.accent}" stroke-width="2.3" stroke-dasharray="${filledArc.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 ${dCx} ${dCy})"/>
      <circle cx="${endX}" cy="${endY}" r="2.8" fill="${t.accent}"/>
      <circle cx="${endX}" cy="${endY}" r="5.5" fill="${t.accent}" fill-opacity="0.22"/>
      ${textPath(ov.rankLevel || 'A+', { x: dCx, y: dCy + 5.5, font: 'serif', size: 26, fill: t.inkPrimary, align: 'center', precision: 2 })}
      ${textPath('RANK', { x: dCx, y: dCy + 17, font: 'monoMedium', size: 6.8, fill: t.inkMuted, tracking: 1.8, align: 'center' })}
    </g>
  `;

  // Middle band: 90-Day Contribution Velocity Oscilloscope Line Chart
  const chartX = 26;
  const chartW = 758;
  const chartTop = 148;
  const chartBottom = 212;
  const chartH = chartBottom - chartTop;

  const days =
    githubDaily && githubDaily.length > 0
      ? githubDaily.slice(-90)
      : Array.from({ length: 90 }, () => ({ date: '', count: 0 }));
  const counts = days.map((d) => d.count || 0);
  const maxVal = Math.max(20, ...counts);
  const smooth = movingAverage(counts, 2);

  const barStep = chartW / Math.max(1, counts.length - 1);
  const bars = [];
  const curvePoints = [];
  let peakIdx = 0;
  let peakVal = -1;

  for (let i = 0; i < counts.length; i++) {
    const x = chartX + i * barStep;
    const rawH = (counts[i] / maxVal) * chartH;
    const yBar = chartBottom - rawH;
    if (counts[i] > peakVal) {
      peakVal = counts[i];
      peakIdx = i;
    }

    if (counts[i] > 0) {
      const intensity = counts[i] / maxVal;
      const barColor = intensity > 0.65 ? t.barHigh : intensity > 0.25 ? t.barMid : t.barBase;
      bars.push(
        `<line x1="${x.toFixed(1)}" y1="${chartBottom}" x2="${x.toFixed(1)}" y2="${yBar.toFixed(1)}" stroke="${barColor}" stroke-width="2" stroke-opacity="${(0.3 + intensity * 0.45).toFixed(2)}" stroke-linecap="round"/>`
      );
    }

    const smoothH = Math.min(chartH, (smooth[i] / maxVal) * chartH * 1.15);
    curvePoints.push({ x, y: chartBottom - smoothH });
  }

  const curveD = catmullRomPath(curvePoints);
  const areaD = `${curveD} L${(chartX + chartW).toFixed(1)} ${chartBottom} L${chartX} ${chartBottom} Z`;

  const peakX = chartX + peakIdx * barStep;
  const peakY = chartBottom - (counts[peakIdx] / maxVal) * chartH;
  const peakLabelAlign = peakX > 680 ? 'right' : 'left';
  const peakLabelX = peakX > 680 ? peakX - 9 : peakX + 9;

  const monthLabels = [];
  let lastMonth = '';
  for (let i = 0; i < days.length; i++) {
    const dt = days[i].date || '';
    const m = dt.slice(5, 7);
    if (m && m !== lastMonth) {
      lastMonth = m;
      const mx = chartX + i * barStep;
      const mName = MONTHS[Number(m) - 1] || m;
      monthLabels.push(
        `<line x1="${mx.toFixed(1)}" y1="${chartBottom}" x2="${mx.toFixed(1)}" y2="${chartBottom + 4}" stroke="${t.borderStrong}" stroke-width="0.8"/>` +
          textPath(mName, { x: mx + 4, y: chartBottom + 16, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.4 })
      );
    }
  }

  // Bottom strip: Full-width Language Spectrum from extended stats /api/overview
  const langs = (ov.languages || []).slice(0, 6);
  const langTotalPct = Math.max(1, langs.reduce((s, l) => s + (l.pct || 0), 0));
  const lBarX = 26;
  const lBarW = W - 52; // 788
  const lBarY = 257;
  const lBarH = 5.5;
  const lGap = 2;

  let lCursor = lBarX;
  const langBars = [];
  langs.forEach((l, i) => {
    const avail = lBarX + lBarW - lCursor;
    if (avail <= 0) return;
    const rawW = (l.pct / langTotalPct) * (lBarW - lGap * Math.max(0, langs.length - 1));
    const sw = i === langs.length - 1 ? avail : Math.max(5, Math.min(avail, rawW));
    langBars.push(
      `<rect x="${lCursor.toFixed(1)}" y="${lBarY}" width="${sw.toFixed(1)}" height="${lBarH}" rx="1.4" fill="${l.color}"/>`
    );
    lCursor += sw + lGap;
  });

  // Evenly distribute single-line language legend across 788px
  const stride = langs.length > 0 ? lBarW / langs.length : lBarW;
  const langLegend = langs
    .map((l, i) => {
      const lx = lBarX + i * stride;
      const nameStr = fitText(l.name, 74, { font: 'sansMedium', size: 10.5 });
      const nameW = measureText(nameStr, { font: 'sansMedium', size: 10.5 });
      return `
        <rect x="${lx.toFixed(1)}" y="275.5" width="5" height="5" rx="1.2" fill="${l.color}"/>
        ${textPath(nameStr, { x: lx + 10, y: 282, font: 'sansMedium', size: 10.5, fill: t.inkPrimary })}
        ${textPath(l.pctText, { x: lx + 10 + nameW + 6, y: 281.8, font: 'mono', size: 9.2, fill: t.inkMuted })}
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="GitHub Overview — Rank ${escapeXml(ov.rankLevel || 'A+')} with 90-day velocity line chart">
  <title>GitHub Overview &amp; Velocity Oscilloscope</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
    <linearGradient id="${id}-area" x1="0" y1="${chartTop}" x2="0" y2="${chartBottom}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.chartAreaTop}" stop-opacity="${t.chartAreaTopOpacity}"/>
      <stop offset="100%" stop-color="${t.chartAreaTop}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-scan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-clip">
      <rect x="${chartX}" y="${chartTop - 4}" width="${chartW}" height="${chartH + 6}"/>
    </clipPath>
  </defs>
  <style>
    @keyframes scanSweep {
      0% { transform: translateX(-140px); opacity: 0; }
      12% { opacity: 1; }
      88% { opacity: 1; }
      100% { transform: translateX(${chartW + 40}px); opacity: 0; }
    }
    .scan-bar {
      animation: scanSweep 7.5s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .scan-bar { animation: none; opacity: 0; }
    }
  </style>

  ${cardFrame(W, H, id, t, 12)}

  <!-- Top telemetry rail -->
  <circle cx="31" cy="21" r="2.4" fill="${t.accent}"/>
  ${textPath('02  ·  GITHUB OVERVIEW  //  VELOCITY & LANGUAGES', { x: 42, y: 24.5, font: 'monoSemi', size: 9, fill: t.inkPrimary, tracking: 1.8 })}
  ${textPath('90-DAY LINE  ·  OWNER · ORG · COLLAB', { x: W - 26, y: 24.5, font: 'mono', size: 8.2, fill: t.inkMuted, tracking: 1.4, align: 'right' })}
  <line x1="24" y1="37" x2="${W - 24}" y2="37" stroke="${t.hairline}" stroke-width="0.85"/>

  <!-- 4 Monumental KPIs + Compact Chronograph Rank Dial -->
  ${kpiSvg}
  ${rankDialSvg}

  <line x1="24" y1="129" x2="${W - 24}" y2="129" stroke="${t.hairline}" stroke-width="0.85"/>

  <!-- Oscilloscope reference grid -->
  <line x1="${chartX}" y1="${chartTop}" x2="${chartX + chartW}" y2="${chartTop}" stroke="${t.hairline}" stroke-width="0.75" stroke-dasharray="2 5"/>
  <line x1="${chartX}" y1="${(chartTop + chartBottom) / 2}" x2="${chartX + chartW}" y2="${(chartTop + chartBottom) / 2}" stroke="${t.hairline}" stroke-width="0.75" stroke-dasharray="2 5"/>
  <line x1="${chartX}" y1="${chartBottom}" x2="${chartX + chartW}" y2="${chartBottom}" stroke="${t.border}" stroke-width="0.9"/>

  ${textPath(String(maxVal), { x: W - 26, y: chartTop + 3, font: 'mono', size: 8, fill: t.inkMuted, align: 'right' })}
  ${textPath(String(Math.round(maxVal / 2)), { x: W - 26, y: (chartTop + chartBottom) / 2 + 3, font: 'mono', size: 8, fill: t.inkMuted, align: 'right' })}
  ${textPath('0', { x: W - 26, y: chartBottom + 3, font: 'mono', size: 8, fill: t.inkMuted, align: 'right' })}

  <!-- 90-day daily impulses & smooth velocity envelope -->
  <g clip-path="url(#${id}-clip)">
    <path d="${areaD}" fill="url(#${id}-area)"/>
    ${bars.join('\n    ')}
    <path d="${curveD}" stroke="${t.chartCurve}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.92"/>
    <rect x="${chartX}" y="${chartBottom - 1}" width="110" height="1.5" fill="url(#${id}-scan)" class="scan-bar"/>
  </g>

  ${
    peakVal > 0
      ? `
  <line x1="${peakX.toFixed(1)}" y1="${chartBottom}" x2="${peakX.toFixed(1)}" y2="${peakY.toFixed(1)}" stroke="${t.accent}" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="${peakX.toFixed(1)}" cy="${peakY.toFixed(1)}" r="5.8" fill="${t.accent}" fill-opacity="0.2"/>
  <circle cx="${peakX.toFixed(1)}" cy="${peakY.toFixed(1)}" r="2.7" fill="${t.accent}"/>
  ${textPath(`PEAK ${peakVal}`, { x: peakLabelX, y: Math.max(chartTop + 9, peakY + 3), font: 'monoSemi', size: 8.5, fill: t.accent, tracking: 1, align: peakLabelAlign })}
  `
      : ''
  }

  ${monthLabels.join('\n  ')}

  <!-- Language Spectrum Strip -->
  <line x1="24" y1="243" x2="${W - 24}" y2="243" stroke="${t.hairline}" stroke-width="0.85"/>
  ${langBars.join('\n  ')}
  ${langLegend}
</svg>`;
}

/**
 * DECK 03 — AI Token Compute (Beloved V1 Layout: Hero Metric + Companion Readouts
 *            + Segmented Model Share on Left · 32-Day Vertical Burn Spectrum on Right)
 * 840 x 204
 */
export function renderTokensCard(tk, tokensDaily, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 204;
  const spine = BENTO_SPINE_X; // 432
  const id = `monolith-tokens-${t.name}`;

  const totalStr = tk.total || '0';
  const rankStr = tk.rank || 'LIVE';
  const costShort = compactMoney(tk.cost) || '—';
  const { activeDays, sessions } = parseMetaParts(tk.meta || '');
  const clientsRail = tk.clients ? `CLIENTS: ${tk.clients.toUpperCase()}` : 'TOKENS.CI';

  // Left-bottom: Segmented Model Share Bar (sorted descending)
  const models = [...(tk.models || [])]
    .sort((a, b) => (b.pct || 0) - (a.pct || 0))
    .slice(0, 4);
  const barX = 26;
  const barW = spine - 20 - barX; // 386
  const barY = 148;
  const barH = 6;

  const segments = [];
  const legendItems = [];
  let accX = barX;
  let usedPct = 0;

  models.slice(0, 3).forEach((m, i) => {
    const pct = Math.max(2, m.pct || 0);
    usedPct += pct;
    const segW = Math.max(4, (pct / 100) * barW - 2);
    const color = t.modelPalette[i % t.modelPalette.length];
    segments.push(
      `<rect x="${accX.toFixed(1)}" y="${barY}" width="${segW.toFixed(1)}" height="${barH}" rx="1.5" fill="${color}"/>`
    );
    accX += segW + 2;
    legendItems.push({ name: m.name, pct: m.pctText || `${pct}%`, color });
  });

  if (usedPct < 98 && accX < barX + barW - 4) {
    const remW = Math.max(4, barX + barW - accX);
    segments.push(
      `<rect x="${accX.toFixed(1)}" y="${barY}" width="${remW.toFixed(1)}" height="${barH}" rx="1.5" fill="${t.segEmpty}"/>`
    );
  }

  let legX = barX;
  const legendSvg = legendItems
    .map((item) => {
      const label = `${item.name} ${item.pct}`;
      const w = measureText(label, { font: 'mono', size: 8.3, tracking: 0.3 });
      const out = `
        <rect x="${legX.toFixed(1)}" y="166.5" width="5.5" height="5.5" rx="1.3" fill="${item.color}"/>
        ${textPath(label, { x: legX + 9.5, y: 172, font: 'mono', size: 8.3, fill: t.inkSecondary, tracking: 0.3 })}
      `;
      legX += w + 20;
      return out;
    })
    .join('');

  // Right zone: 32-Day Daily Burn Spectrum Bar Chart
  const specX = spine + 22; // 454
  const specW = W - 26 - specX; // 360
  const specTop = 80;
  const specBottom = 160;
  const specH = specBottom - specTop;

  const daily =
    tokensDaily && tokensDaily.length > 0
      ? tokensDaily.slice(-32)
      : Array.from({ length: 28 }, () => ({ date: '', tokens: 0 }));
  const dailyVals = daily.map((d) => d.tokens || 0);
  const maxBurn = Math.max(1e6, ...dailyVals);
  const peakIdx = dailyVals.reduce((b, v, i) => (v > dailyVals[b] ? i : b), 0);

  const count = dailyVals.length;
  const gap = 3.2;
  const itemW = Math.max(3, (specW - gap * (count - 1)) / count);

  const burnBars = dailyVals
    .map((v, i) => {
      const bx = specX + i * (itemW + gap);
      const frac = v / maxBurn;
      const bh = Math.max(3, frac * specH);
      const by = specBottom - bh;
      const isPeak = i === peakIdx && v > 0;
      const fill = isPeak ? t.accent : frac > 0.55 ? t.barHigh : frac > 0.25 ? t.barMid : t.barBase;
      const op = isPeak ? 1 : 0.88;
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${itemW.toFixed(1)}" height="${bh.toFixed(1)}" rx="1.4" fill="${fill}" fill-opacity="${op}"/>`;
    })
    .join('\n  ');

  const firstDate = (daily[0]?.date || '').slice(5).replace('-', '.');
  const lastDate = (daily[daily.length - 1]?.date || '').slice(5).replace('-', '.');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="AI Token Compute — ${escapeXml(totalStr)} tokens, Rank ${escapeXml(rankStr)} on tokens.ci">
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

  <!-- Left zone: Hero total + companion KPIs + model share bar -->
  ${textPath(totalStr, { x: 26, y: 100, font: 'serif', size: 52, fill: t.inkPrimary, tracking: -0.8, precision: 2 })}
  ${textPath('TOTAL TOKENS', { x: 26, y: 118, font: 'monoMedium', size: 8.5, fill: t.inkMuted, tracking: 1.8 })}

  <line x1="168" y1="62" x2="168" y2="112" stroke="${t.hairline}" stroke-width="0.85"/>

  ${textPath(rankStr, { x: 184, y: 86, font: 'monoSemi', size: 15.5, fill: t.accent, tracking: -0.3 })}
  ${textPath('GLOBAL RANK', { x: 184, y: 102, font: 'mono', size: 7.8, fill: t.inkMuted, tracking: 1.2 })}

  ${textPath(costShort, { x: 274, y: 86, font: 'monoSemi', size: 15.5, fill: t.inkPrimary, tracking: -0.3 })}
  ${textPath('COMPUTE', { x: 274, y: 102, font: 'mono', size: 7.8, fill: t.inkMuted, tracking: 1.2 })}

  ${textPath(sessions, { x: 356, y: 86, font: 'monoSemi', size: 15.5, fill: t.inkPrimary, tracking: -0.3 })}
  ${textPath('SESSIONS', { x: 356, y: 102, font: 'mono', size: 7.8, fill: t.inkMuted, tracking: 1.2 })}

  ${textPath('MODEL SHARE', { x: 26, y: 139, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.4 })}
  ${textPath(activeDays, { x: spine - 20, y: 139, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.2, align: 'right' })}
  ${segments.join('\n  ')}
  ${legendSvg}

  <!-- Right zone: 32-Day Daily Burn Spectrum Bar Chart -->
  ${textPath(`DAILY BURN SPECTRUM  ·  ${count}D`, { x: specX, y: 65, font: 'monoMedium', size: 8.5, fill: t.inkSecondary, tracking: 1.5 })}
  ${textPath(`PEAK ${formatCompactNum(maxBurn)}`, { x: W - 26, y: 65, font: 'monoSemi', size: 8.5, fill: t.accent, tracking: 1.2, align: 'right' })}

  <line x1="${specX}" y1="${specTop}" x2="${W - 26}" y2="${specTop}" stroke="${t.hairline}" stroke-width="0.75" stroke-dasharray="2 5"/>
  <line x1="${specX}" y1="${specBottom}" x2="${W - 26}" y2="${specBottom}" stroke="${t.border}" stroke-width="0.85"/>
  ${burnBars}

  ${textPath(firstDate || 'START', { x: specX, y: 176, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.2 })}
  ${textPath('TOKENS / ACTIVE DAY', { x: specX + specW / 2, y: 176, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.5, align: 'center' })}
  ${textPath(lastDate || 'NOW', { x: W - 26, y: 176, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.2, align: 'right' })}
</svg>`;
}
