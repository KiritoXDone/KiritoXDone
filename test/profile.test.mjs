import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { renderActivity, updateHistory } from "../scripts/lib/render-activity.mjs";
import { renderStats } from "../scripts/lib/render-stats.mjs";
import { THEMES } from "../scripts/lib/theme.mjs";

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

test("new, constant and partial series render without invented points", () => {
  const snapshot = { ...sample, syncedAt: "2026-12-23T05:00:00Z", history: [] };
  for (const theme of Object.values(THEMES)) {
    for (const compact of [false, true]) {
      assert.doesNotMatch(renderActivity(theme, snapshot, compact), /<circle/);
      const history = [
        { date: "2026-12-10", stars: "3K" },
        { date: "2026-12-23", stars: "3K", tokens: "1B" },
      ];
      const chart = renderActivity(theme, { ...snapshot, history }, compact);
      assert.doesNotMatch(chart, /NaN|undefined|Infinity/);
      assert.equal(chart.match(/<circle/g)?.length, 1);
      assert.ok(chart.includes(compact ? "M0 14L116 14" : "M0 19L106 19"));
    }
  }
});

test("model names cannot insert markup or new table rows", () => {
  const tokens = { ...sample.tokens, models: [{ name: "<img> |\n[link](test)", pctText: "12%" }] };
  const page = renderStats({ ...sample, tokens });
  assert.doesNotMatch(page, /<img>|\[link\]/);
  assert.match(page, /&lt;img&gt; &#124; &#91;link&#93;/);
});

test("offline rendering reproduces the linked files and an outage keeps the snapshot", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "profile-test-"));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  for (const dir of ["scripts", "data"]) {
    fs.cpSync(path.join(root, dir), path.join(temp, dir), { recursive: true });
  }
  const run = (...args) => execFileSync(process.execPath, ["scripts/sync.mjs", ...args], {
    cwd: temp, stdio: "pipe",
  });
  run("--render-only");
  for (const page of ["README.md", "STATS.md"]) {
    const md = read(root, page);
    for (const [, name] of md.matchAll(/(?:src|srcset)="\.\/(assets\/[^"#]+)(?:#still)?"/g)) {
      assert.equal(read(temp, name), read(root, name), name);
    }
  }
  assert.equal(read(temp, "STATS.md"), read(root, "STATS.md"));
  const empty = path.join(temp, "empty");
  fs.mkdirSync(empty);
  run("--from-dir", empty);
  assert.equal(read(temp, "data/snapshot.json"), read(root, "data/snapshot.json"));
});
