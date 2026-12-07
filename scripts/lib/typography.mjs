import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SORA_BOLD = opentype.loadSync(path.resolve(__dirname, "../fonts/Sora-700.ttf"));

function buildDisplayPath(text, { x = 0, y = 0, size = 44, letterSpacing = 0 }) {
  const str = String(text ?? "");
  const scale = size / SORA_BOLD.unitsPerEm;
  const out = new opentype.Path();
  const chars = [...str];
  let cursorX = x;
  let prevGlyph = null;

  for (let i = 0; i < chars.length; i++) {
    const glyph = SORA_BOLD.charToGlyph(chars[i]);
    if (prevGlyph && glyph) {
      cursorX += SORA_BOLD.getKerningValue(prevGlyph, glyph) * scale;
    }
    const gPath = glyph.getPath(cursorX, y, size);
    for (const cmd of gPath.commands) {
      out.commands.push(cmd);
    }
    cursorX += (glyph.advanceWidth || 0) * scale;
    prevGlyph = glyph;

    if (i < chars.length - 1 && letterSpacing) {
      cursorX += letterSpacing;
    }
  }

  return { path: out, width: cursorX - x };
}

export function measureDisplayWidth(text, { size = 44, letterSpacing = 0 } = {}) {
  const str = String(text ?? "");
  if (!str) return 0;
  const scale = size / SORA_BOLD.unitsPerEm;
  const chars = [...str];
  let width = 0;
  let prevGlyph = null;

  for (let i = 0; i < chars.length; i++) {
    const glyph = SORA_BOLD.charToGlyph(chars[i]);
    if (prevGlyph && glyph) {
      width += SORA_BOLD.getKerningValue(prevGlyph, glyph) * scale;
    }
    width += (glyph.advanceWidth || 0) * scale;
    prevGlyph = glyph;
    if (i < chars.length - 1 && letterSpacing) {
      width += letterSpacing;
    }
  }

  return width;
}

/**
 * Renders monumental Sora Bold display headlines & hero numbers as smooth SVG <path> outlines.
 */
export function displayPath(
  text,
  { x = 0, y = 0, size = 44, letterSpacing = 0, anchor = "start", fill = "#000", decimalPlaces = 2 } = {}
) {
  const str = String(text ?? "");
  if (!str.trim()) return "";

  const width = measureDisplayWidth(str, { size, letterSpacing });
  let startX = x;
  if (anchor === "middle") startX = x - width / 2;
  else if (anchor === "end") startX = x - width;

  const { path: p } = buildDisplayPath(str, { x: startX, y, size, letterSpacing });
  const d = p.toPathData(decimalPlaces);
  if (!d) return "";
  return `<path d="${d}" fill="${fill}" shape-rendering="geometricPrecision"/>`;
}

/**
 * Optically centers Sora Bold display text around (cx, cy) using true glyph bounding box.
 */
export function centeredDisplayPath(
  text,
  { cx = 0, cy = 0, size = 33, letterSpacing = 0, fill = "#000", decimalPlaces = 2 } = {}
) {
  const str = String(text ?? "");
  if (!str.trim()) return "";

  const probe = buildDisplayPath(str, { x: 0, y: 0, size, letterSpacing });
  const bb = probe.path.getBoundingBox();
  const offsetX = cx - (bb.x1 + bb.x2) / 2;
  const offsetY = cy - (bb.y1 + bb.y2) / 2;

  const { path: p } = buildDisplayPath(str, { x: offsetX, y: offsetY, size, letterSpacing });
  const d = p.toPathData(decimalPlaces);
  if (!d) return "";
  return `<path d="${d}" fill="${fill}" shape-rendering="geometricPrecision"/>`;
}
