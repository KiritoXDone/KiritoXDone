import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_PATH = path.resolve(__dirname, '../data-snapshot.json');

const BASE_URL =
  process.env.EXTENDED_STATS_BASE_URL ||
  'https://github-stats-extended-backend-sigma.vercel.app';
const USERNAME = process.env.GITHUB_USERNAME || 'KiritoXDone';

export const ENDPOINTS = {
  ghfind: `${BASE_URL}/api/ghfind?username=${USERNAME}&layout=wide&locale=en`,
  overview: `${BASE_URL}/api/overview?username=${USERNAME}&include_all_commits=true&role=OWNER%2CORGANIZATION_MEMBER%2CCOLLABORATOR`,
  tokens: `${BASE_URL}/api/tokens?username=${USERNAME}&layout=wide&hide_cost=false`,
};

function decodeXml(str = '') {
  return String(str)
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&apos;', "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim();
}

function isErrorSvg(svg) {
  if (!svg || !svg.includes('<svg')) return true;
  if (svg.includes('Something went wrong')) return true;
  if (svg.includes('data-testid="message"')) return true;
  return false;
}

function extractByTestIdText(svg, testId) {
  const re = new RegExp(
    `<text\\b[^>]*data-testid="${testId}"[^>]*>([\\s\\S]*?)<\\/text>`,
    'i'
  );
  const m = svg.match(re);
  return m ? decodeXml(m[1].replace(/<[^>]+>/g, '')) : '';
}

function extractByClassText(svg, cls) {
  const re = new RegExp(
    `<text\\b[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/text>`,
    'i'
  );
  const m = svg.match(re);
  return m ? decodeXml(m[1].replace(/<[^>]+>/g, '')) : '';
}

function extractGroupByTestId(svg, testId) {
  const openRe = new RegExp(`<g\\b[^>]*data-testid="${testId}"[^>]*>`, 'i');
  const startMatch = openRe.exec(svg);
  if (!startMatch) return '';
  const contentStart = startMatch.index + startMatch[0].length;
  const tagRe = /<\/?g\b[^>]*>/gi;
  tagRe.lastIndex = contentStart;
  let depth = 1;
  let m;
  while ((m = tagRe.exec(svg)) !== null) {
    const tag = m[0];
    if (tag.startsWith('</')) {
      depth--;
      if (depth === 0) return svg.slice(contentStart, m.index);
    } else if (!tag.endsWith('/>')) {
      depth++;
    }
  }
  return '';
}

/**
 * Parses `/api/ghfind` SVG emitted by KiritoXDone/github-stats-extended.
 */
export function parseGhfindSvg(svg) {
  if (isErrorSvg(svg)) return null;

  const score = extractByTestIdText(svg, 'ghfind-score');
  if (!score) return null;

  const weeklyDelta = extractByClassText(svg, 'ghf-score-delta');
  const tier = extractByTestIdText(svg, 'ghfind-tier');
  const rankLine = extractByTestIdText(svg, 'ghfind-rank');

  const dimOrder = [
    ['account_maturity', 'Maturity'],
    ['original_project_quality', 'Original'],
    ['contribution_quality', 'Contribs'],
    ['ecosystem_impact', 'Ecosystem'],
    ['community_influence', 'Community'],
    ['activity_authenticity', 'Authentic'],
  ];

  const dimensions = [];
  for (const [key, fallbackLabel] of dimOrder) {
    const group = extractGroupByTestId(svg, `ghfind-dim-${key}`);
    if (!group) continue;
    const label = extractByClassText(group, 'ghf-dim-label') || fallbackLabel;
    const filled = (group.match(/class="[^"]*\bghf-seg-filled\b[^"]*"/g) || []).length;
    const empty = (group.match(/class="[^"]*\bghf-seg-empty\b[^"]*"/g) || []).length;
    dimensions.push({ key, label, filled, total: Math.max(6, filled + empty) });
  }

  const prCount = extractByTestIdText(svg, 'ghfind-pr-count');
  const prSummary = extractByTestIdText(svg, 'ghfind-pr-summary');

  const prRepos = [];
  for (let i = 0; i < 8; i++) {
    const g = extractGroupByTestId(svg, `ghfind-pr-repo-${i}`);
    if (!g) break;
    const name = extractByClassText(g, 'ghf-pill-repo');
    const stars = extractByClassText(g, 'ghf-pill-stars');
    if (name) prRepos.push({ name, stars });
  }

  const fallbackRight = !prCount
    ? extractByClassText(extractGroupByTestId(svg, 'ghfind-fallback-right'), 'ghf-hero-unit')
    : '';

  return {
    score,
    weeklyDelta,
    tier,
    rankLine,
    dimensions,
    prCount,
    prSummary,
    prRepos,
    fallbackRight,
  };
}

/**
 * Parses `/api/overview` SVG emitted by KiritoXDone/github-stats-extended.
 */
export function parseOverviewSvg(svg) {
  if (isErrorSvg(svg)) return null;

  const statIds = [
    ['stars', 'Total Stars'],
    ['commits', 'Total Commits'],
    ['prs', 'Total PRs'],
    ['issues', 'Total Issues'],
    ['contribs', 'Contributed To'],
  ];

  const stats = [];
  for (const [id, fallbackLabel] of statIds) {
    const g = extractGroupByTestId(svg, `overview-stat-${id}`);
    if (!g) continue;
    const label = extractByClassText(g, 'ov-stat-label') || fallbackLabel;
    const value = extractByClassText(g, 'ov-stat-val');
    if (value) stats.push({ id, label, value });
  }

  if (stats.length === 0) return null;

  const rankLevel = extractByTestIdText(svg, 'overview-rank') || 'A+';
  let rankProgress = 0.82;
  const ringMatch = svg.match(
    /class="[^"]*\bov-ring-progress\b[^"]*"[^>]*stroke-dasharray="([\d.]+)\s+([\d.]+)"/i
  ) || svg.match(
    /stroke-dasharray="([\d.]+)\s+([\d.]+)"[^>]*class="[^"]*\bov-ring-progress\b[^"]*"/i
  );
  if (ringMatch) {
    const filled = Number(ringMatch[1]);
    const circ = Number(ringMatch[2]);
    if (Number.isFinite(filled) && Number.isFinite(circ) && circ > 0) {
      rankProgress = Math.max(0.05, Math.min(1, filled / circ));
    }
  }

  const languages = [];
  for (let i = 0; i < 10; i++) {
    const g = extractGroupByTestId(svg, `overview-lang-${i}`);
    if (!g) break;
    const name = extractByClassText(g, 'ov-lang-name');
    const pctText = extractByClassText(g, 'ov-lang-pct');
    const colorMatch = g.match(/<circle\b[^>]*fill="([^"]+)"/i);
    const pct = parseFloat(pctText.replace('%', '')) || 0;
    if (name) {
      languages.push({
        name,
        pctText: pctText || `${pct.toFixed(1)}%`,
        pct,
        color: colorMatch ? colorMatch[1] : '#8b949e',
      });
    }
  }

  return { stats, rankLevel, rankProgress, languages };
}

/**
 * Parses `/api/tokens` SVG emitted by KiritoXDone/github-stats-extended.
 */
export function parseTokensSvg(svg) {
  if (isErrorSvg(svg)) return null;

  const total = extractByTestIdText(svg, 'tokens-total');
  if (!total) return null;

  const rank = extractByTestIdText(svg, 'tokens-rank');
  const cost = extractByTestIdText(svg, 'tokens-cost');
  const metaRaw = extractByClassText(svg, 'tok-meta');
  const meta = metaRaw.replace(/^·\s*/, '').trim();

  const breakdownGroup = extractGroupByTestId(svg, 'tokens-breakdown');
  const breakdownVals = [...breakdownGroup.matchAll(/<text\b[^>]*class="[^"]*\btok-stat-val\b[^"]*"[^>]*>([\s\S]*?)<\/text>/gi)].map(
    (m) => decodeXml(m[1])
  );
  const breakdown = {
    input: breakdownVals[0] || '—',
    output: breakdownVals[1] || '—',
    cacheRead: breakdownVals[2] || '—',
  };

  const clients = extractByTestIdText(svg, 'tokens-clients');

  const models = [];
  for (let i = 0; i < 8; i++) {
    const g = extractGroupByTestId(svg, `tokens-model-${i}`);
    if (!g) break;
    const legend = extractByClassText(g, 'tok-legend');
    const colorMatch = g.match(/<circle\b[^>]*fill="([^"]+)"/i);
    const lm = legend.match(/^(.*)\s+([\d.]+%)$/);
    if (lm) {
      models.push({
        name: lm[1].trim(),
        pctText: lm[2],
        pct: parseFloat(lm[2]) || 0,
        color: colorMatch ? colorMatch[1] : '#8b949e',
      });
    } else if (legend) {
      models.push({ name: legend, pctText: '', pct: 0, color: colorMatch ? colorMatch[1] : '#8b949e' });
    }
  }

  // Extract footer "Updated Dec 4, 2026" inside tokens-models-section
  const modelsGroup = extractGroupByTestId(svg, 'tokens-models-section');
  const subMatches = [...modelsGroup.matchAll(/<text\b[^>]*class="[^"]*\btok-sub\b[^"]*"[^>]*>([\s\S]*?)<\/text>/gi)].map(
    (m) => decodeXml(m[1])
  );
  const updated = subMatches.find((s) => s.startsWith('Updated ')) || '';

  return { total, rank, cost, meta, breakdown, clients, models, updated };
}

async function fetchSvg(url, timeoutMs = 15000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'KiritoXDone-Profile-Monolith/1.0' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

export async function loadExtendedStatsData({ offline = false } = {}) {
  let snapshot = null;
  if (fs.existsSync(SNAPSHOT_PATH)) {
    try {
      snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    } catch {
      snapshot = null;
    }
  }

  const result = {
    syncedAt: snapshot?.syncedAt || new Date().toISOString(),
    source: BASE_URL,
    ghfind: snapshot?.ghfind || null,
    overview: snapshot?.overview || null,
    tokens: snapshot?.tokens || null,
  };

  if (!offline) {
    const tasks = [
      ['ghfind', ENDPOINTS.ghfind, parseGhfindSvg],
      ['overview', ENDPOINTS.overview, parseOverviewSvg],
      ['tokens', ENDPOINTS.tokens, parseTokensSvg],
    ];

    let liveHits = 0;
    await Promise.all(
      tasks.map(async ([key, url, parser]) => {
        try {
          const svg = await fetchSvg(url);
          const parsed = parser(svg);
          if (parsed) {
            result[key] = parsed;
            liveHits++;
            console.log(`[extended-stats] synced live ${key}`);
          } else {
            console.warn(`[extended-stats] ${key} returned non-data SVG, keeping cached snapshot`);
          }
        } catch (err) {
          console.warn(`[extended-stats] ${key} fetch failed (${err.message}), keeping cached snapshot`);
        }
      })
    );

    if (liveHits > 0) {
      result.syncedAt = new Date().toISOString();
      fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(result, null, 2) + '\n', 'utf8');
    }
  }

  if (!result.ghfind || !result.overview || !result.tokens) {
    throw new Error(
      'Missing extended stats data (both live fetch and scripts/data-snapshot.json unavailable).'
    );
  }

  return result;
}
