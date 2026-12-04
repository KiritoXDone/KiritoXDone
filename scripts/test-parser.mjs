import assert from 'node:assert/strict';
import { parseGhfindSvg, parseOverviewSvg, parseTokensSvg } from './lib/extended-stats.mjs';

const sampleGhfind = `<svg xmlns="http://www.w3.org/2000/svg" width="762" height="202">
  <g data-testid="ghfind-score-section">
    <text x="25" y="27" class="ghf-hero-score" data-testid="ghfind-score">Lv.84</text>
    <text x="108" y="27" class="ghf-score-delta">+2.4</text>
    <text x="336" y="21" class="ghf-tier-text" data-testid="ghfind-tier">A+ Tier</text>
    <text x="25" y="48" class="ghf-meta" data-testid="ghfind-rank">@KiritoXDone · Top 3%</text>
    <g data-testid="ghfind-dim-account_maturity">
      <text class="ghf-dim-label">Maturity</text>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-empty"/>
    </g>
    <g data-testid="ghfind-dim-original_project_quality">
      <text class="ghf-dim-label">Original</text>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-empty"/>
    </g>
    <g data-testid="ghfind-dim-contribution_quality">
      <text class="ghf-dim-label">Contribs</text>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
    </g>
    <g data-testid="ghfind-dim-ecosystem_impact">
      <text class="ghf-dim-label">Ecosystem</text>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-empty"/><rect class="ghf-seg-empty"/>
    </g>
    <g data-testid="ghfind-dim-community_influence">
      <text class="ghf-dim-label">Community</text>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-empty"/><rect class="ghf-seg-empty"/>
    </g>
    <g data-testid="ghfind-dim-activity_authenticity">
      <text class="ghf-dim-label">Authentic</text>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
      <rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/><rect class="ghf-seg-filled"/>
    </g>
  </g>
  <g data-testid="ghfind-pr-section">
    <text class="ghf-hero-pr" data-testid="ghfind-pr-count">151</text>
    <text class="ghf-meta" data-testid="ghfind-pr-summary">across 6 external repos</text>
    <g data-testid="ghfind-pr-repo-0">
      <text class="ghf-pill-repo">pingdotgg/t3code</text>
      <text class="ghf-pill-stars">★18k</text>
    </g>
    <g data-testid="ghfind-pr-repo-1">
      <text class="ghf-pill-repo">getpaseo/paseo</text>
      <text class="ghf-pill-stars">★4.2k</text>
    </g>
  </g>
</svg>`;

const sampleOverview = `<svg xmlns="http://www.w3.org/2000/svg" width="762" height="184">
  <g data-testid="overview-stats-section">
    <g data-testid="overview-stat-stars"><text class="ov-stat-label">Total Stars</text><text class="ov-stat-val">542</text></g>
    <g data-testid="overview-stat-commits"><text class="ov-stat-label">Total Commits</text><text class="ov-stat-val">2.0k</text></g>
    <g data-testid="overview-stat-prs"><text class="ov-stat-label">Total PRs</text><text class="ov-stat-val">151</text></g>
    <g data-testid="overview-stat-issues"><text class="ov-stat-label">Total Issues</text><text class="ov-stat-val">31</text></g>
    <g data-testid="overview-stat-contribs"><text class="ov-stat-label">Contributed To</text><text class="ov-stat-val">24</text></g>
    <g data-testid="overview-rank-ring">
      <circle r="38" class="ov-ring-progress" stroke-width="5.5" stroke-dasharray="198.0 238.8" transform="rotate(-90)" />
      <text data-testid="overview-rank">A+</text>
    </g>
  </g>
  <g data-testid="overview-langs-section">
    <g data-testid="overview-lang-0"><circle fill="#A97BFF"/><text class="ov-lang-name">Kotlin</text><text class="ov-lang-pct">44.2%</text></g>
    <g data-testid="overview-lang-1"><circle fill="#3178c6"/><text class="ov-lang-name">TypeScript</text><text class="ov-lang-pct">26.8%</text></g>
  </g>
</svg>`;

const sampleTokens = `<svg xmlns="http://www.w3.org/2000/svg" width="762" height="168">
  <g data-testid="tokens-summary-section">
    <text class="tok-hero-value" data-testid="tokens-total">17.71B</text>
    <text class="tok-rank-text" data-testid="tokens-rank">#367</text>
    <text class="tok-cost" data-testid="tokens-cost">$15,878.28</text>
    <text class="tok-meta">· 109d active · 3.9K sessions</text>
    <g data-testid="tokens-breakdown">
      <text class="tok-stat-val">396.6M</text>
      <text class="tok-stat-val">27.8M</text>
      <text class="tok-stat-val">17.27B</text>
    </g>
  </g>
  <g data-testid="tokens-models-section">
    <text class="tok-sub" data-testid="tokens-clients">codex · antigravity-cli</text>
    <g data-testid="tokens-model-0"><circle fill="#a78bfa"/><text class="tok-legend">gpt-6-astra 38.6%</text></g>
    <g data-testid="tokens-model-1"><circle fill="#60a5fa"/><text class="tok-legend">gpt-6.2-sol 20%</text></g>
    <text class="tok-sub">Updated Dec 4, 2026</text>
  </g>
</svg>`;

const g = parseGhfindSvg(sampleGhfind);
assert.equal(g.score, 'Lv.84');
assert.equal(g.weeklyDelta, '+2.4');
assert.equal(g.tier, 'A+ Tier');
assert.equal(g.dimensions.length, 6);
assert.equal(g.dimensions[2].filled, 6);
assert.equal(g.prCount, '151');
assert.equal(g.prRepos.length, 2);
assert.equal(g.prRepos[0].name, 'pingdotgg/t3code');

const o = parseOverviewSvg(sampleOverview);
assert.equal(o.stats.length, 5);
assert.equal(o.stats[0].value, '542');
assert.equal(o.rankLevel, 'A+');
assert.ok(o.rankProgress > 0.8 && o.rankProgress < 0.85);
assert.equal(o.languages.length, 2);
assert.equal(o.languages[1].name, 'TypeScript');

const tk = parseTokensSvg(sampleTokens);
assert.equal(tk.total, '17.71B');
assert.equal(tk.rank, '#367');
assert.equal(tk.cost, '$15,878.28');
assert.equal(tk.meta, '109d active · 3.9K sessions');
assert.equal(tk.breakdown.cacheRead, '17.27B');
assert.equal(tk.clients, 'codex · antigravity-cli');
assert.equal(tk.models[0].name, 'gpt-6-astra');
assert.equal(tk.models[0].pct, 38.6);
assert.equal(tk.updated, 'Updated Dec 4, 2026');

assert.equal(parseGhfindSvg('<svg><text>Something went wrong</text></svg>'), null);
console.log('All extended-stats SVG parser assertions passed!');
