#!/usr/bin/env node
// node scripts/sync.mjs                 Refresh the daily snapshot and STATS.md.
// node scripts/sync.mjs --render-only   Rebuild STATS.md and static README artwork.
// node scripts/sync.mjs --from-dir DIR  Read tokens.svg, ghfind.svg and overview.svg.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import {
  parseGhfindSvg,
  parseOverviewSvg,
  parseTokensSvg,
} from "./lib/parse-cards.mjs";
import { updateHistory } from "./lib/history.mjs";
import { renderOrbit, renderWordmark } from "./lib/render-hero.mjs";
import { renderStats } from "./lib/render-stats.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");
const SNAPSHOT_PATH = path.join(ROOT_DIR, "data/snapshot.json");

const USERNAME = process.env.PROFILE_USERNAME || "KiritoXDone";
const BACKEND_BASE = (
  process.env.STATS_BACKEND_URL ||
  "https://github-stats-extended-backend-sigma.vercel.app"
).replace(/\/$/, "");

const ENDPOINTS = {
  tokens: `${BACKEND_BASE}/api/tokens?username=${encodeURIComponent(USERNAME)}&layout=wide&hide_cost=true`,
  ghfind: `${BACKEND_BASE}/api/ghfind?username=${encodeURIComponent(USERNAME)}&layout=wide&locale=en`,
  overview: `${BACKEND_BASE}/api/overview?username=${encodeURIComponent(USERNAME)}&include_all_commits=true&role=OWNER%2CORGANIZATION_MEMBER%2CCOLLABORATOR`,
};

async function fetchWithRetry(url, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "KiritoXDone-Profile-Sync/1.0",
          Accept: "image/svg+xml,text/plain,*/*",
        },
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const text = await res.text();
      if (!text.includes("<svg")) {
        throw new Error("Response did not contain SVG markup");
      }
      return text;
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 1200 * (i + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function refresh(history, fromDir) {
  const entries = await Promise.all(
    Object.entries(ENDPOINTS).map(async ([name, url]) => {
      const svg = fromDir === undefined
        ? await fetchWithRetry(url)
        : fs.readFileSync(path.join(fromDir, `${name}.svg`), "utf8");
      return [name, svg];
    })
  );
  const cards = Object.fromEntries(entries);
  const snapshot = {
    username: USERNAME,
    source: BACKEND_BASE,
    syncedAt: new Date().toISOString(),
    tokens: parseTokensSvg(cards.tokens),
    ghfind: parseGhfindSvg(cards.ghfind),
    overview: parseOverviewSvg(cards.overview),
  };
  snapshot.history = updateHistory(history, snapshot);
  return snapshot;
}

function renderArtwork() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  for (const mode of ["light", "dark"]) {
    const outputs = {
      [`orbit-${mode}.svg`]: renderOrbit(mode),
      [`orbit-compact-${mode}.svg`]: renderOrbit(mode, true),
      [`wordmark-${mode}.svg`]: renderWordmark(mode),
      [`wordmark-compact-${mode}.svg`]: renderWordmark(mode, true),
    };
    for (const [filename, svg] of Object.entries(outputs)) {
      fs.writeFileSync(path.join(ASSETS_DIR, filename), svg, "utf8");
    }
  }
}

async function main() {
  const { values } = parseArgs({
    options: { "render-only": { type: "boolean" }, "from-dir": { type: "string" } },
  });
  const saved = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
  const snapshot = values["render-only"] ? saved : await refresh(saved.history, values["from-dir"]);
  const stats = renderStats(snapshot);

  if (values["render-only"]) {
    renderArtwork();
  } else {
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
  }
  fs.writeFileSync(path.join(ROOT_DIR, "STATS.md"), stats, "utf8");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
