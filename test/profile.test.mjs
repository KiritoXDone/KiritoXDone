import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { updateHistory } from "../scripts/lib/history.mjs";
import { parseOverviewSvg, parseTokensSvg } from "../scripts/lib/parse-cards.mjs";
import { renderStats } from "../scripts/lib/render-stats.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (base, name) => fs.readFileSync(path.join(base, name), "utf8");
const sample = JSON.parse(read(root, "data/snapshot.json"));

const cards = {
  overview: `<svg><text data-testid="overview-rank">A+</text>
    <g data-testid="overview-stat-stars" data-total="0"><text class="ov-stat-val">0</text></g>
    <g data-testid="overview-stat-commits" data-total="7011"><text class="ov-stat-val">7k</text></g>
    <g data-testid="overview-stat-contribs"><text class="ov-stat-val">41</text></g>
    <g data-testid="overview-lang-0"><text class="ov-lang-name">C++</text>
      <text class="ov-lang-pct">52.6%</text></g></svg>`,
  tokens: `<svg><text data-testid="tokens-total" data-total="44461543193">44.46B</text>
    <text class="tok-meta">131d active &#183; 5.4K sessions</text>
    <g data-testid="tokens-breakdown"><text class="tok-stat-val">1B</text>
      <text class="tok-stat-val">0.15B</text><text class="tok-stat-val">43.31B</text></g>
    <text class="tok-legend">model 66%</text></svg>`,
  ghfind: `<svg><text data-testid="ghfind-score">Lv.90</text>
    <text data-testid="ghfind-pr-count">159</text></svg>`,
};

test("a refresh replaces today's totals, trims the UTC window and leaves gaps", () => {
  const history = [
    { date: "2026-12-18", tokens: "1B" },
    { date: "2026-12-19", tokens: "2B" },
    { date: "2027-01-01", stars: "3K", commits: "1K", tokens: "4B" },
  ];
  const today = {
    syncedAt: "2027-01-01T23:59:59Z",
    overview: parseOverviewSvg(cards.overview),
    tokens: parseTokensSvg(cards.tokens),
  };
  const updated = updateHistory(history, today);
  assert.deepEqual(updated, [history[1], {
    date: "2027-01-01", stars: "0", commits: "7k", tokens: "44.46B",
    counts: { stars: 0, commits: 7011, tokens: 44_461_543_193 },
  }]);
  assert.deepEqual(updateHistory(updated, today), updated);
  const tomorrow = { ...today, syncedAt: "2027-01-02T00:00:00Z" };
  assert.deepEqual(updateHistory(updated, tomorrow), [
    updated[1],
    { ...updated[1], date: "2027-01-02" },
  ]);
});

test("a rounded label cannot replace an exact count", () => {
  assert.throws(() => parseTokensSvg(cards.tokens.replace(' data-total="44461543193"', "")),
    /data-total for tokens-total/);
  assert.throws(() => parseOverviewSvg(cards.overview.replace(' data-total="0"', "")),
    /data-total for overview-stat-stars/);
});

test("rank badges follow the wordmark and both live images cover each layout and theme", () => {
  const md = read(root, "README.md");
  const urls = Array.from(md.matchAll(/(?:src|srcset)="(https:[^"]+)"/g),
    ([, url]) => new URL(url.replaceAll("&amp;", "&")));
  assert.equal(urls.length, 8);
  const variants = new Set();
  for (const url of urls) {
    assert.equal(url.origin, sample.source);
    assert.equal(url.pathname, "/api/activity");
    assert.equal(url.searchParams.get("username"), sample.username);
    variants.add([
      url.searchParams.get("view") ?? "totals",
      url.searchParams.get("layout") ?? "wide",
      url.searchParams.get("theme"),
    ].join("/"));
  }
  for (const view of ["badges", "totals"]) {
    for (const layout of ["compact", "wide"]) {
      for (const theme of ["dark", "light"]) {
        assert.ok(variants.has(`${view}/${layout}/${theme}`));
      }
    }
  }
  assert.match(md, /Agent Engineer">\s*<\/picture><br>\s*<picture>[\s\S]*?view=badges/);
  assert.doesNotMatch(md, /assets\/activity-/);
});

test("model names cannot insert markup or new table rows", () => {
  const tokens = { ...sample.tokens, models: [{ name: "<img> |\n[link](test)", pctText: "12%" }] };
  const page = renderStats({ ...sample, tokens });
  assert.doesNotMatch(page, /<img>|\[link\]/);
  assert.match(page, /&lt;img&gt; &#124; &#91;link&#93;/);
});

function sandbox(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "profile-test-"));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  for (const dir of ["scripts", "data"]) {
    fs.cpSync(path.join(root, dir), path.join(temp, dir), { recursive: true });
  }
  const run = (...args) => execFileSync(process.execPath, ["scripts/sync.mjs", ...args], {
    cwd: temp, stdio: "pipe",
  });
  return { temp, run };
}

test("offline rendering reproduces the tables and only the artwork linked by the README", (t) => {
  const { temp, run } = sandbox(t);
  run("--render-only");
  const linked = new Set();
  for (const [, name] of read(root, "README.md").matchAll(/(?:src|srcset)="\.\/assets\/([^"#]+)/g)) {
    linked.add(name);
    assert.equal(read(temp, `assets/${name}`), read(root, `assets/${name}`), name);
  }
  for (const dir of [temp, root]) {
    const files = fs.readdirSync(path.join(dir, "assets")).filter((name) => name.endsWith(".svg"));
    assert.deepEqual(files.sort(), [...linked].sort());
  }
  const stats = read(temp, "STATS.md");
  assert.equal(stats, read(root, "STATS.md"));
  assert.doesNotMatch(stats, /<picture>|<img/);
});

test("daily sync writes only the current snapshot and tables after all cards succeed", (t) => {
  const { temp, run } = sandbox(t);
  for (const [name, svg] of Object.entries(cards)) {
    fs.writeFileSync(path.join(temp, `${name}.svg`), svg);
  }
  run("--from-dir", temp);
  assert.equal(fs.existsSync(path.join(temp, "assets")), false);
  const json = read(temp, "data/snapshot.json");
  const stats = read(temp, "STATS.md");
  const data = JSON.parse(json);
  assert.deepEqual(data.ghfind, { score: "Lv.90", prCount: "159" });
  assert.deepEqual(data.overview.languages, [{ name: "C++", pctText: "52.6%" }]);
  assert.deepEqual(data.tokens.models, [{ name: "model", pctText: "66.0%" }]);
  assert.equal(data.overview.rankLevel, "A+");
  assert.match(stats, /\| 0 \| 7k \| 44\.46B \|/);
  assert.match(stats, /\| C\+\+ \| 52\.6% \|/);
  assert.match(stats, /\| model \| 66\.0% \|/);
  assert.match(stats, /43\.31B tokens \(97\.4% of the total\)/);

  fs.renameSync(path.join(temp, "tokens.svg"), path.join(temp, "tokens_dark.svg"));
  assert.throws(() => run("--from-dir", temp), /ENOENT.*tokens\.svg/);
  fs.writeFileSync(path.join(temp, "tokens.svg"), cards.tokens.replace("model 66%", ""));
  assert.throws(() => run("--from-dir", temp), /Missing token model distribution/);
  assert.equal(read(temp, "data/snapshot.json"), json);
  assert.equal(read(temp, "STATS.md"), stats);
});
