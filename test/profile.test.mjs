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

test("a refresh replaces today's values, trims the UTC window and never fills gaps", () => {
  const history = [
    { date: "2026-12-18", tokens: "1B" },
    { date: "2026-12-19", tokens: "2B" },
    { date: "2027-01-01", stars: "3K", commits: "1K", tokens: "4B" },
  ];
  const today = { syncedAt: "2027-01-01T23:59:59Z", tokens: { total: "5B" } };
  const updated = updateHistory(history, today);
  assert.deepEqual(updated, [
    history[1],
    { date: "2027-01-01", stars: "3K", commits: "1K", tokens: "5B" },
  ]);
  assert.deepEqual(updateHistory(updated, today), updated);
  const tomorrow = { ...today, syncedAt: "2027-01-02T00:00:00Z" };
  assert.deepEqual(updateHistory(updated, tomorrow), [
    updated[1],
    { date: "2027-01-02", tokens: "5B" },
  ]);
});

test("the archive keeps Extended labels alongside exact chart data, including zero", () => {
  const overview = parseOverviewSvg(`<svg><text data-testid="overview-rank">A+</text>
    <g data-testid="overview-stat-stars" data-total="0"><text class="ov-stat-val">0</text></g>
    <g data-testid="overview-stat-commits" data-total="7011"><text class="ov-stat-val">7k</text></g></svg>`);
  const tokens = parseTokensSvg(`<svg><text data-testid="tokens-total" data-total="44461543193">44.46B</text></svg>`);
  const syncedAt = "2026-12-23T05:00:00Z";
  const history = updateHistory([], { syncedAt, overview, tokens });
  assert.deepEqual(history, [{
    date: "2026-12-23", stars: "0", commits: "7k", tokens: "44.46B",
    counts: { stars: 0, commits: 7011, tokens: 44_461_543_193 },
  }]);
  assert.match(renderStats({ ...sample, history }), /\| 0 \| 7k \| 44\.46B \|/);
  const oldCard = parseTokensSvg('<svg><text data-testid="tokens-total">45B</text></svg>');
  const revised = updateHistory(history, { syncedAt, tokens: oldCard });
  assert.deepEqual(revised[0].counts, { stars: 0, commits: 7011 });
  assert.equal(history[0].counts.tokens, 44_461_543_193);
  assert.deepEqual(updateHistory([], { syncedAt }), []);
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

test("an outage keeps the snapshot", (t) => {
  const { temp, run } = sandbox(t);
  const empty = path.join(temp, "empty");
  fs.mkdirSync(empty);
  run("--from-dir", empty);
  assert.equal(read(temp, "data/snapshot.json"), read(root, "data/snapshot.json"));
});
