import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFonts } from './lib/typography.mjs';
import { THEMES } from './lib/theme.mjs';
import { renderHero } from './lib/render-hero.mjs';
import { renderSectionHeader, renderSpecPlate, renderLinkButtons, renderFooter } from './lib/render-footer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');

function writeSvg(filename, content) {
  fs.writeFileSync(path.join(ASSETS_DIR, filename), content.trim() + '\n', 'utf8');
}

function main() {
  loadFonts();
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  const generatedFiles = new Set();
  const emit = (name, svg) => {
    writeSvg(name, svg);
    generatedFiles.add(name);
  };

  for (const [mode, t] of Object.entries(THEMES)) {
    emit(`hero-${mode}.svg`, renderHero(t));

    emit(
      `section-telemetry-${mode}.svg`,
      renderSectionHeader(
        { index: '01', title: 'LIVE TELEMETRY', rightLabel: 'GHFIND  ·  GITHUB  ·  TOKENS.CI' },
        t
      )
    );

    emit(
      `section-system-${mode}.svg`,
      renderSectionHeader(
        { index: '02', title: 'SYSTEM & CHANNELS', rightLabel: 'STACK  ·  FOCUS  ·  LINKS' },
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

  console.log(`Generated ${generatedFiles.size} bespoke 762px SVG assets (dark + light) into assets/`);
}

main();
