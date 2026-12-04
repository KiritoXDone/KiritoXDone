import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, '../fonts');

const FONT_FILES = {
  serif: 'InstrumentSerif-Regular.ttf',
  serifItalic: 'InstrumentSerif-Italic.ttf',
  sans: 'Inter-Regular.woff',
  sansMedium: 'Inter-Medium.woff',
  sansSemi: 'Inter-SemiBold.woff',
  sansBold: 'Inter-Bold.woff',
  mono: 'JetBrainsMono-Regular.ttf',
  monoMedium: 'JetBrainsMono-Medium.ttf',
  monoSemi: 'JetBrainsMono-SemiBold.ttf',
};

const loadedFonts = {};

export function loadFonts() {
  for (const [key, filename] of Object.entries(FONT_FILES)) {
    if (!loadedFonts[key]) {
      loadedFonts[key] = opentype.loadSync(path.join(FONTS_DIR, filename));
    }
  }
  return loadedFonts;
}

export function measureText(text, { font = 'sans', size = 14, tracking = 0 } = {}) {
  const fonts = loadFonts();
  const f = fonts[font];
  if (!f) throw new Error(`Unknown font: ${font}`);
  const scale = size / f.unitsPerEm;
  const glyphs = f.stringToGlyphs(String(text));
  let width = 0;
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    width += (g.advanceWidth || 0) * scale;
    if (i < glyphs.length - 1) {
      width += f.getKerningValue(g, glyphs[i + 1]) * scale + tracking;
    }
  }
  return width;
}

/**
 * Converts text into an exact SVG <path> string with kerning, custom tracking,
 * and alignment — 100% immune to OS/browser font fallback across GitHub Camo.
 */
export function textPath(
  text,
  {
    x = 0,
    y = 0,
    font = 'sans',
    size = 14,
    fill = '#ffffff',
    opacity = 1,
    tracking = 0,
    align = 'left',
    precision = 1,
    cls = '',
  } = {}
) {
  const str = String(text ?? '');
  if (!str) return '';

  const fonts = loadFonts();
  const f = fonts[font];
  if (!f) throw new Error(`Unknown font: ${font}`);

  const totalWidth = measureText(str, { font, size, tracking });
  let startX = x;
  if (align === 'center') startX = x - totalWidth / 2;
  else if (align === 'right') startX = x - totalWidth;

  const scale = size / f.unitsPerEm;
  const glyphs = f.stringToGlyphs(str);
  const combinedPath = new opentype.Path();

  let cursorX = startX;
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    const gp = g.getPath(cursorX, y, size);
    combinedPath.extend(gp);
    cursorX += (g.advanceWidth || 0) * scale;
    if (i < glyphs.length - 1) {
      cursorX += f.getKerningValue(g, glyphs[i + 1]) * scale + tracking;
    }
  }

  const d = combinedPath.toPathData(precision);
  if (!d) return '';
  const opAttr = opacity < 1 ? ` fill-opacity="${opacity}"` : '';
  const clsAttr = cls ? ` class="${cls}"` : '';
  return `<path d="${d}" fill="${fill}"${opAttr}${clsAttr}/>`;
}

/**
 * Helper to draw mixed-style inline runs starting at x (or right/center aligned).
 */
export function textRuns(runs, { x = 0, y = 0, align = 'left' } = {}) {
  const widths = runs.map((r) => measureText(r.text, r));
  const totalWidth = widths.reduce((a, b) => a + b, 0);
  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right') cursorX = x - totalWidth;

  const parts = [];
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    parts.push(
      textPath(r.text, {
        ...r,
        x: cursorX + (r.dx || 0),
        y: y + (r.dy || 0),
        align: 'left',
      })
    );
    cursorX += widths[i] + (r.gap || 0);
  }
  return parts.join('\n  ');
}
