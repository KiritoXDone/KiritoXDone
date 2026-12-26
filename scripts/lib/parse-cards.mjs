// Extract the daily archive and activity card fields from Extended SVGs.
function decodeEntities(str = "") {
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

function parseCompactNumber(str) {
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
  if (!m) throw new Error(`Missing ${testId}`);
  return decodeEntities(m[1]);
}

function exactCount(svg, testId) {
  const tag = svg.match(new RegExp(`<[^<>]*data-testid="${testId}"[^<>]*>`))?.[0];
  const count = Number(tag?.match(/\bdata-total="(\d+)"/)?.[1]);
  if (!Number.isSafeInteger(count)) throw new Error(`Invalid data-total for ${testId}`);
  return count;
}

function extractGroup(svg, testId) {
  const startRe = new RegExp(`<g[^>]*data-testid="${testId}"[^>]*>`, "i");
  const startMatch = startRe.exec(svg);
  if (!startMatch) return "";
  let depth = 1;
  const tagRe = /<\/?g\b[^>]*>/gi;
  tagRe.lastIndex = startMatch.index + startMatch[0].length;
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

export function parseTokensSvg(svg) {
  const total = matchTestIdText(svg, "tokens-total");
  const count = exactCount(svg, "tokens-total");
  const meta = decodeEntities(svg.match(/class="tok-meta"[^>]*>([^<]+)</)?.[1]);
  const breakdown = extractGroup(svg, "tokens-breakdown");
  const values = [...breakdown.matchAll(/class="tok-stat-val"[^>]*>([^<]+)</g)];
  const cacheRead = decodeEntities(values[2]?.[1]);
  const cacheNum = parseCompactNumber(cacheRead);
  const cacheSharePct = count > 0 && cacheRead
    ? `${Math.min(100, (cacheNum / count) * 100).toFixed(1)}%`
    : "";

  const models = [];
  for (const [, text] of svg.matchAll(/class="tok-legend"[^>]*>([^<]+)</g)) {
    const match = decodeEntities(text).match(/^(.*?)\s+([\d.]+)%$/);
    if (match) {
      models.push({ name: match[1].trim(), pctText: `${parseFloat(match[2]).toFixed(1)}%` });
    }
  }

  if (!models.length) throw new Error("Missing token model distribution");
  return {
    total,
    count,
    activeDays: meta.match(/\d+d\s+active/i)?.[0],
    sessions: meta.match(/[\d.]+[KMB]?\s+sessions/i)?.[0],
    breakdown: { cacheRead, cacheSharePct },
    models,
  };
}

export function parseGhfindSvg(svg) {
  return {
    score: matchTestIdText(svg, "ghfind-score"),
    prCount: matchTestIdText(svg, "ghfind-pr-count"),
  };
}

export function parseOverviewSvg(svg) {
  const stats = {};
  for (const id of ["stars", "commits", "contribs"]) {
    const testId = `overview-stat-${id}`;
    const group = extractGroup(svg, testId);
    const value = group.match(/class="ov-stat-val"[^>]*>([^<]+)</);
    if (!value) throw new Error(`Missing ${testId}`);
    stats[id] = { value: decodeEntities(value[1]) };
    if (id !== "contribs") stats[id].count = exactCount(group, testId);
  }

  const languages = [];
  for (let i = 0; ; i++) {
    const group = extractGroup(svg, `overview-lang-${i}`);
    if (!group) break;
    const name = group.match(/class="ov-lang-name"[^>]*>([^<]+)</);
    const pct = group.match(/class="ov-lang-pct"[^>]*>([^<]+)</);
    if (name && pct) {
      languages.push({ name: decodeEntities(name[1]), pctText: decodeEntities(pct[1]) });
    }
  }

  if (!languages.length) throw new Error("Missing language distribution");
  return { stats, rankLevel: matchTestIdText(svg, "overview-rank"), languages };
}
