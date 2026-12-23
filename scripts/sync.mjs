#!/usr/bin/env node
/**
 * Fetches live telemetry SVGs from https://github-stats-extended-backend-sigma.vercel.app
 * (/api/tokens, /api/ghfind, /api/overview), parses structured metrics into data/snapshot.json,
 * and renders the profile artwork, activity charts and detailed stats.
 *
 * Usage:
 *   node scripts/sync.mjs                 # Fetch live cards and render the profile
 *   node scripts/sync.mjs --render-only   # Render SVGs and STATS.md from data/snapshot.json
 *   node scripts/sync.mjs --from-dir /tmp # Parse SVGs from local directory (for testing)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  parseGhfindSvg,
  parseOverviewSvg,
  parseTokensSvg,
} from "./lib/parse-cards.mjs";
import { renderActivity, updateHistory } from "./lib/render-activity.mjs";
import { renderHero } from "./lib/render-hero.mjs";
import { renderStats } from "./lib/render-stats.mjs";
import { renderTokensBento } from "./lib/render-tokens.mjs";
import { renderTrioBento } from "./lib/render-trio.mjs";
import { THEMES } from "./lib/theme.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");
const DATA_DIR = path.join(ROOT_DIR, "data");
const SNAPSHOT_PATH = path.join(DATA_DIR, "snapshot.json");

const USERNAME = process.env.PROFILE_USERNAME || "KiritoXDone";
const BACKEND_BASE = (
  process.env.STATS_BACKEND_URL ||
  "https://github-stats-extended-backend-sigma.vercel.app"
).replace(/\/$/, "");

const ENDPOINTS = {
  tokens: `${BACKEND_BASE}/api/tokens?username=${encodeURIComponent(USERNAME)}&layout=wide&hide_cost=false`,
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

function loadExistingSnapshot() {
  if (!fs.existsSync(SNAPSHOT_PATH)) {
    return {
      username: USERNAME,
      source: BACKEND_BASE,
      syncedAt: null,
      tokens: null,
      ghfind: null,
      overview: null,
    };
  }
  return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
}

async function resolveSnapshot(args) {
  const existing = loadExistingSnapshot();
  const renderOnly = args.includes("--render-only");
  const fromDirIdx = args.indexOf("--from-dir");
  const fromDir = fromDirIdx !== -1 ? args[fromDirIdx + 1] : null;

  if (renderOnly) {
    console.log("Mode: --render-only (using data/snapshot.json)");
    return existing;
  }

  let raw = {};
  if (fromDir) {
    console.log(`Mode: --from-dir (${fromDir})`);
    const readIf = (candidates) => {
      for (const fn of candidates) {
        const p = path.join(fromDir, fn);
        if (fs.existsSync(p)) return fs.readFileSync(p, "utf8");
      }
      return null;
    };
    raw.tokens = readIf(["tokens.svg", "tokens_dark.svg", "tokens_light.svg"]);
    raw.ghfind = readIf(["ghfind.svg", "ghfind_dark.svg", "ghfind_light.svg"]);
    raw.overview = readIf(["overview.svg", "overview_dark.svg", "overview_light.svg"]);
  } else {
    console.log(`Fetching live cards for @${USERNAME} from ${BACKEND_BASE}...`);
    const entries = await Promise.all(
      Object.entries(ENDPOINTS).map(async ([key, url]) => {
        try {
          const svg = await fetchWithRetry(url);
          console.log(`  [ok] ${key} (${svg.length}B)`);
          return [key, svg];
        } catch (err) {
          console.warn(`  [warn] ${key} fetch failed (${err.message}); keeping previous snapshot`);
          return [key, null];
        }
      })
    );
    raw = Object.fromEntries(entries);
  }

  const parsedTokens = raw.tokens ? parseTokensSvg(raw.tokens) : null;
  const parsedGhfind = raw.ghfind ? parseGhfindSvg(raw.ghfind) : null;
  const parsedOverview = raw.overview ? parseOverviewSvg(raw.overview) : null;

  if (!parsedTokens && !parsedGhfind && !parsedOverview && existing.syncedAt) {
    console.warn("No fresh measurements. Keeping the last snapshot and its timestamp.");
    return existing;
  }

  const next = {
    username: USERNAME,
    source: BACKEND_BASE,
    syncedAt: new Date().toISOString(),
    tokens: parsedTokens || existing.tokens,
    ghfind: parsedGhfind || existing.ghfind,
    overview: parsedOverview || existing.overview,
  };

  if (!next.tokens || !next.ghfind || !next.overview) {
    throw new Error(
      `Incomplete telemetry snapshot (tokens=${Boolean(next.tokens)}, ghfind=${Boolean(next.ghfind)}, overview=${Boolean(next.overview)})`
    );
  }

  // Only record fresh measurements. Failed endpoints retain their last totals.
  next.history = updateHistory(existing.history, {
    syncedAt: next.syncedAt,
    overview: parsedOverview,
    tokens: parsedTokens,
  });

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(next, null, 2) + "\n", "utf8");
  console.log(`Updated ${SNAPSHOT_PATH}`);
  return next;
}

function renderAllAssets(snapshot) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const filesWritten = [];

  for (const [mode, theme] of Object.entries(THEMES)) {
    const outputs = {
      [`hero-${mode}.svg`]: renderHero(theme),
      [`hero-compact-${mode}.svg`]: renderHero(theme, true),
      [`activity-${mode}.svg`]: renderActivity(theme, snapshot),
      [`activity-compact-${mode}.svg`]: renderActivity(theme, snapshot, true),
      [`bento-tokens-${mode}.svg`]: renderTokensBento(theme, snapshot.tokens),
      [`bento-trio-${mode}.svg`]: renderTrioBento(theme, {
        ghfind: snapshot.ghfind,
        overview: snapshot.overview,
      }),
    };

    for (const [filename, svg] of Object.entries(outputs)) {
      fs.writeFileSync(path.join(ASSETS_DIR, filename), svg.replace(/[ \t]+$/gm, ""), "utf8");
      filesWritten.push(filename);
    }
  }

  fs.writeFileSync(path.join(ROOT_DIR, "STATS.md"), renderStats(snapshot), "utf8");
  console.log(`Rendered STATS.md and ${filesWritten.length} profile SVGs`);
}

async function main() {
  const snapshot = await resolveSnapshot(process.argv.slice(2));
  renderAllAssets(snapshot);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
