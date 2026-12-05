import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFonts } from './lib/typography.mjs';
import { THEMES } from './lib/theme.mjs';
import { loadExtendedStatsData } from './lib/extended-stats.mjs';
import { renderHero } from './lib/render-hero.mjs';
import { renderGhfindCard, renderOverviewCard, renderTokensCard } from './lib/render-telemetry.mjs';
import { renderSectionHeader, renderSpecPlate, renderLinkButtons, renderFooter } from './lib/render-footer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');

function writeSvg(filename, content) {
  fs.writeFileSync(path.join(ASSETS_DIR, filename), content.trim() + '\n', 'utf8');
}

async function main() {
  const offline = process.argv.includes('--offline');
  const seriesOnly = process.argv.includes('--series-only');
  loadFonts();
  const data = await loadExtendedStatsData({ offline, seriesOnly });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  const generatedFiles = new Set();
  const emit = (name, svg) => {
    writeSvg(name, svg);
    generatedFiles.add(name);
  };

  for (const [mode, t] of Object.entries(THEMES)) {
    emit(`hero-${mode}.svg`, renderHero(data, t));

    emit(
      `section-telemetry-${mode}.svg`,
      renderSectionHeader(
        { index: '01', title: 'LIVE TELEMETRY', rightLabel: 'EXTENDED STATS  ·  CUSTOM RENDER' },
        t
      )
    );

    emit(`card-ghfind-${mode}.svg`, renderGhfindCard(data.ghfind, t));
    emit(`card-overview-${mode}.svg`, renderOverviewCard(data.overview, data.series?.githubDaily, t));
    emit(`card-tokens-${mode}.svg`, renderTokensCard(data.tokens, data.series?.tokensDaily, t));

    emit(
      `section-system-${mode}.svg`,
      renderSectionHeader(
        { index: '02', title: 'SYSTEM & CHANNELS', rightLabel: 'ARCHITECTURE  ·  LINKS' },
        t
      )
    );

    emit(`spec-plate-${mode}.svg`, renderSpecPlate(t));

    for (const btn of renderLinkButtons(t)) {
      emit(`link-${btn.id}-${mode}.svg`, btn.svg);
    }

    emit(`footer-${mode}.svg`, renderFooter(t));
  }

  for (const existing of fs.readdirSync(ASSETS_DIR)) {
    if (existing.endsWith('.svg') && !generatedFiles.has(existing)) {
      fs.unlinkSync(path.join(ASSETS_DIR, existing));
    }
  }

  console.log(`Generated ${generatedFiles.size} bespoke 840px Monolith SVG assets (dark + light).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
