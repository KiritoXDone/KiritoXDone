/**
 * Parsers for the three live SVG card endpoints hosted on
 * https://github-stats-extended-backend-sigma.vercel.app:
 *   - /api/tokens?username=KiritoXDone&layout=wide
 *   - /api/ghfind?username=KiritoXDone&layout=wide
 *   - /api/overview?username=KiritoXDone&include_all_commits=true
 *
 * Uses stable `data-testid` markers emitted by @stats-organization/github-readme-stats-core.
 */

export function decodeEntities(str = "") {
  return String(str)
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&nbsp;", " ")
    .trim();
}

export function parseCompactNumber(str) {
  if (!str) return 0;
  const m = String(str).trim().match(/^([\d.,]+)\s*([KMBT])?$/i);
  if (!m) return 0;
  const n = parseFloat(m[1].replaceAll(",", ""));
  if (!Number.isFinite(n)) return 0;
  const mult = { K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[(m[2] || "").toUpperCase()] || 1;
  return n * mult;
}

function matchTestIdText(svg, testId) {
  const re = new RegExp(`data-testid="${testId}"[^>]*>([^<]+)<`, "i");
  const m = svg.match(re);
  return m ? decodeEntities(m[1]) : "";
}

// Older Extended cards have only a rounded display label.
function exactCount(svg, testId) {
  const tag = svg.match(new RegExp(`<[^<>]*data-testid="${testId}"[^<>]*>`))?.[0];
  const count = Number(tag?.match(/\bdata-total="(\d+)"/)?.[1]);
  return Number.isSafeInteger(count) ? count : undefined;
}

function extractGroup(svg, testId) {
  const startRe = new RegExp(`<g[^>]*data-testid="${testId}"[^>]*>`, "i");
  const startMatch = startRe.exec(svg);
  if (!startMatch) return "";
  let depth = 1;
  let idx = startMatch.index + startMatch[0].length;
  const tagRe = /<\/?g\b[^>]*>/gi;
  tagRe.lastIndex = idx;
  let m;
  while ((m = tagRe.exec(svg)) !== null) {
    if (m[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) {
        return svg.slice(startMatch.index, m.index + m[0].length);
      }
    } else if (!m[0].endsWith("/>")) {
      depth += 1;
    }
  }
  return svg.slice(startMatch.index);
}

/**
 * Parse /api/tokens?username=...&layout=wide
 */
export function parseTokensSvg(svg) {
  if (!svg || svg.includes("Something went wrong") || !svg.includes('data-testid="tokens-total"')) {
    return null;
  }

  const total = matchTestIdText(svg, "tokens-total");
  const rank = matchTestIdText(svg, "tokens-rank");
  const cost = matchTestIdText(svg, "tokens-cost");
  const clientsRaw = matchTestIdText(svg, "tokens-clients");
  const clients = clientsRaw
    ? clientsRaw.split("·").map((s) => s.trim()).filter(Boolean)
    : [];

  const metaMatch = svg.match(/class="tok-meta"[^>]*>([^<]+)</);
  const metaRaw = metaMatch ? decodeEntities(metaMatch[1]).replace(/^·\s*/, "") : "";
  const activeDaysMatch = metaRaw.match(/(\d+d\s+active)/i);
  const sessionsMatch = metaRaw.match(/([\d.]+[KMB]?\s+sessions)/i);

  const breakdownGroup = extractGroup(svg, "tokens-breakdown");
  const statVals = [...breakdownGroup.matchAll(/class="tok-stat-val"[^>]*>([^<]+)</g)].map((m) =>
    decodeEntities(m[1])
  );
  const input = statVals[0] || "0";
  const output = statVals[1] || "0";
  const cacheRead = statVals[2] || "0";

  // Compute cache read share (%)
  const totalNum = parseCompactNumber(total);
  const cacheNum = parseCompactNumber(cacheRead);
  const cacheSharePct =
    totalNum > 0 && cacheNum > 0
      ? `${Math.min(99.9, (cacheNum / totalNum) * 100).toFixed(1)}%`
      : "";

  const models = [];
  for (let i = 0; i < 6; i++) {
    const g = extractGroup(svg, `tokens-model-${i}`);
    if (!g) break;
    const colorMatch = g.match(/fill="(#[0-9a-fA-F]{3,8})"/);
    const textMatch = g.match(/class="tok-legend"[^>]*>([^<]+)</);
    if (!textMatch) continue;
    const label = decodeEntities(textMatch[1]);
    const pctMatch = label.match(/^(.*?)\s+([\d.]+)%$/);
    if (pctMatch) {
      const pctNum = parseFloat(pctMatch[2]);
      models.push({
        name: pctMatch[1].trim(),
        pct: pctNum,
        pctText: `${pctNum.toFixed(1)}%`,
        color: colorMatch ? colorMatch[1] : "#2997ff",
      });
    }
  }

  const updatedMatch = svg.match(/Updated\s+([A-Za-z]+\s+\d+,\s+\d{4})/);
  const updated = updatedMatch ? updatedMatch[1] : "";

  return {
    total,
    count: exactCount(svg, "tokens-total"),
    rank,
    cost,
    meta: metaRaw,
    activeDays: activeDaysMatch ? activeDaysMatch[1] : "",
    sessions: sessionsMatch ? sessionsMatch[1] : "",
    breakdown: {
      input,
      output,
      cacheRead,
      cacheSharePct,
    },
    clients,
    models,
    updated,
  };
}

/**
 * Parse /api/ghfind?username=...&layout=wide
 */
export function parseGhfindSvg(svg) {
  if (!svg || svg.includes("Something went wrong") || !svg.includes('data-testid="ghfind-score"')) {
    return null;
  }

  const score = matchTestIdText(svg, "ghfind-score");
  const tier = matchTestIdText(svg, "ghfind-tier");
  const rankLine = matchTestIdText(svg, "ghfind-rank");
  const deltaMatch = svg.match(/class="ghf-score-delta"[^>]*>([^<]+)</);
  const weeklyDelta = deltaMatch ? decodeEntities(deltaMatch[1]) : "";

  // Extract Top X% and #rank / total from rankLine
  const topPctMatch = rankLine.match(/(Top\s+[\d.]+%)/i);
  const rankNumMatch = rankLine.match(/(#[\d,]+\s*\/\s*[\d,]+)/);

  const dimKeys = [
    "account_maturity",
    "original_project_quality",
    "contribution_quality",
    "ecosystem_impact",
    "community_influence",
    "activity_authenticity",
  ];
  const dimensions = [];
  for (const key of dimKeys) {
    const g = extractGroup(svg, `ghfind-dim-${key}`);
    if (!g) continue;
    const labelMatch = g.match(/class="ghf-dim-label"[^>]*>([^<]+)</);
    const filled = (g.match(/class="ghf-seg-filled"/g) || []).length;
    const empty = (g.match(/class="ghf-seg-empty"/g) || []).length;
    dimensions.push({
      key,
      label: labelMatch ? decodeEntities(labelMatch[1]) : key,
      filled,
      total: filled + empty || 6,
    });
  }

  const prCount = matchTestIdText(svg, "ghfind-pr-count");
  const prSummary = matchTestIdText(svg, "ghfind-pr-summary");
  const popularMatch = prSummary.match(/(\d+)\s+into\s+popular/i);
  const corePctMatch = prSummary.match(/(\d+)%\s+core/i);

  const prRepos = [];
  for (let i = 0; i < 4; i++) {
    const g = extractGroup(svg, `ghfind-pr-repo-${i}`);
    if (!g) break;
    const repoMatch = g.match(/class="ghf-pill-repo"[^>]*>([^<]+)</);
    const starsMatch = g.match(/class="ghf-pill-stars"[^>]*>([^<]+)</);
    if (repoMatch) {
      prRepos.push({
        name: decodeEntities(repoMatch[1]),
        stars: starsMatch ? decodeEntities(starsMatch[1]) : "",
      });
    }
  }

  return {
    score,
    weeklyDelta,
    tier,
    rankLine,
    topPct: topPctMatch ? topPctMatch[1] : "",
    rankRatio: rankNumMatch ? rankNumMatch[1] : "",
    dimensions,
    prCount,
    prSummary,
    popularPrCount: popularMatch ? popularMatch[1] : "",
    coreCodePct: corePctMatch ? parseInt(corePctMatch[1], 10) : null,
    prRepos,
  };
}

/**
 * Parse /api/overview?username=...&include_all_commits=true
 */
export function parseOverviewSvg(svg) {
  if (!svg || svg.includes("Something went wrong") || !svg.includes('data-testid="overview-rank"')) {
    return null;
  }

  const statIds = ["stars", "commits", "prs", "issues", "contribs"];
  const stats = {};
  for (const id of statIds) {
    const g = extractGroup(svg, `overview-stat-${id}`);
    const valMatch = g.match(/class="ov-stat-val"[^>]*>([^<]+)</);
    const labelMatch = g.match(/class="ov-stat-label"[^>]*>([^<]+)</);
    stats[id] = {
      label: labelMatch ? decodeEntities(labelMatch[1]) : id,
      value: valMatch ? decodeEntities(valMatch[1]) : "",
      count: exactCount(g, `overview-stat-${id}`),
    };
  }

  const rankLevel = matchTestIdText(svg, "overview-rank");
  const ringGroup = extractGroup(svg, "overview-rank-ring");
  const dashMatch = ringGroup.match(/stroke-dasharray="([\d.]+)\s+([\d.]+)"/);
  const rankProgress = dashMatch
    ? Math.max(0.05, Math.min(1, parseFloat(dashMatch[1]) / parseFloat(dashMatch[2])))
    : 0.9;

  const languages = [];
  for (let i = 0; i < 8; i++) {
    const g = extractGroup(svg, `overview-lang-${i}`);
    if (!g) break;
    const colorMatch = g.match(/fill="(#[0-9a-fA-F]{3,8})"/);
    const nameMatch = g.match(/class="ov-lang-name"[^>]*>([^<]+)</);
    const pctMatch = g.match(/class="ov-lang-pct"[^>]*>([^<]+)</);
    if (nameMatch && pctMatch) {
      const pctText = decodeEntities(pctMatch[1]);
      languages.push({
        name: decodeEntities(nameMatch[1]),
        pctText,
        pct: parseFloat(pctText.replace("%", "")) || 0,
        color: colorMatch ? colorMatch[1] : "#2997ff",
      });
    }
  }

  return {
    stats,
    rankLevel,
    rankProgress,
    languages,
  };
}
