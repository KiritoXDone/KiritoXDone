import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, "../fonts");

const FONTS = {
  500: opentype.loadSync(path.join(FONTS_DIR, "SpaceGrotesk-500.ttf")),
  600: opentype.loadSync(path.join(FONTS_DIR, "SpaceGrotesk-600.ttf")),
  700: opentype.loadSync(path.join(FONTS_DIR, "SpaceGrotesk-700.ttf")),
};

function getFont(weight = 500) {
  const w = Number(weight);
  if (w >= 650) return FONTS[700];
  if (w >= 550) return FONTS[600];
  return FONTS[500];
}

/**
 * Geometric filled vector arrow matched to Sora cap-height (730/1000 em) & stem weight,
 * since Sora's TTF glyph table omits Unicode arrows (↑ / ↓).
 */
function appendArrowCommands(outPath, dir, x, y, fontSize, weight) {
  const s = fontSize / 1000;
  const halfStroke = (weight >= 650 ? 52 : weight >= 550 ? 47 : 42) * s;
  const adv = 600 * s;
  const cx = x + adv / 2;
  const top = y - 705 * s;
  const bot = y - 25 * s;
  const headW = 245 * s;
  const headDrop = 245 * s;
  const diagT = halfStroke * 1.414;

  const pts =
    dir === "up"
      ? [
          [cx, top],
          [cx + headW, top + headDrop],
          [cx + headW - diagT * 0.72, top + headDrop + diagT * 0.72],
          [cx + halfStroke, top + diagT * 1.25],
          [cx + halfStroke, bot],
          [cx - halfStroke, bot],
          [cx - halfStroke, top + diagT * 1.25],
          [cx - headW + diagT * 0.72, top + headDrop + diagT * 0.72],
          [cx - headW, top + headDrop],
        ]
      : [
          [cx, bot],
          [cx + headW, bot - headDrop],
          [cx + headW - diagT * 0.72, bot - headDrop - diagT * 0.72],
          [cx + halfStroke, bot - diagT * 1.25],
          [cx + halfStroke, top],
          [cx - halfStroke, top],
          [cx - halfStroke, bot - diagT * 1.25],
          [cx - headW + diagT * 0.72, bot - headDrop - diagT * 0.72],
          [cx - headW, bot - headDrop],
        ];

  outPath.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    outPath.lineTo(pts[i][0], pts[i][1]);
  }
  outPath.close();
  return adv;
}

function buildTextPathObject(text, { x = 0, y = 0, size = 12, weight = 500, letterSpacing = 0 }) {
  const str = String(text ?? "");
  const font = getFont(weight);
  const scale = size / font.unitsPerEm;
  const out = new opentype.Path();

  const chars = [...str];
  let cursorX = x;
  let prevGlyph = null;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if ((ch === "↑" || ch === "↓") && font.charToGlyphIndex(ch) === 0) {
      const adv = appendArrowCommands(out, ch === "↑" ? "up" : "down", cursorX, y, size, weight);
      cursorX += adv;
      prevGlyph = null;
    } else {
      const glyph = font.charToGlyph(ch);
      if (prevGlyph && glyph) {
        cursorX += font.getKerningValue(prevGlyph, glyph) * scale;
      }
      const gPath = glyph.getPath(cursorX, y, size);
      for (const cmd of gPath.commands) {
        out.commands.push(cmd);
      }
      cursorX += (glyph.advanceWidth || 0) * scale;
      prevGlyph = glyph;
    }

    if (i < chars.length - 1 && letterSpacing) {
      cursorX += letterSpacing;
    }
  }

  return { path: out, width: cursorX - x };
}

export function measureText(text, { size = 12, weight = 500, letterSpacing = 0 } = {}) {
  const str = String(text ?? "");
  if (!str) return 0;
  const font = getFont(weight);
  const scale = size / font.unitsPerEm;
  const chars = [...str];
  let width = 0;
  let prevGlyph = null;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if ((ch === "↑" || ch === "↓") && font.charToGlyphIndex(ch) === 0) {
      width += 600 * scale;
      prevGlyph = null;
    } else {
      const glyph = font.charToGlyph(ch);
      if (prevGlyph && glyph) {
        width += font.getKerningValue(prevGlyph, glyph) * scale;
      }
      width += (glyph.advanceWidth || 0) * scale;
      prevGlyph = glyph;
    }
    if (i < chars.length - 1 && letterSpacing) {
      width += letterSpacing;
    }
  }

  return width;
}

export function measurePillWidth(
  text,
  { size = 9.5, weight = 600, letterSpacing = 0, padX = 18, minWidth = 40 } = {}
) {
  return Math.max(minWidth, Math.ceil(measureText(text, { size, weight, letterSpacing }) + padX));
}

export function textPath(
  text,
  {
    x = 0,
    y = 0,
    size = 12,
    weight = 500,
    letterSpacing = 0,
    anchor = "start",
    fill = "#000",
    opacity,
    decimalPlaces = 2,
  } = {}
) {
  const str = String(text ?? "");
  if (!str.trim()) return "";

  const width = measureText(str, { size, weight, letterSpacing });
  let startX = x;
  if (anchor === "middle") startX = x - width / 2;
  else if (anchor === "end") startX = x - width;

  const { path: p } = buildTextPathObject(str, {
    x: startX,
    y,
    size,
    weight,
    letterSpacing,
  });
  const d = p.toPathData(decimalPlaces);
  if (!d) return "";

  const opAttr = opacity != null ? ` fill-opacity="${opacity}"` : "";
  return `<path d="${d}" fill="${fill}"${opAttr}/>`;
}

/**
 * Optically centers text horizontally AND vertically around (cx, cy) using its true glyph bbox.
 */
export function centeredTextPath(
  text,
  {
    cx = 0,
    cy = 0,
    size = 26,
    weight = 700,
    letterSpacing = 0,
    fill = "#000",
    opacity,
    decimalPlaces = 2,
  } = {}
) {
  const str = String(text ?? "");
  if (!str.trim()) return "";

  const probe = buildTextPathObject(str, { x: 0, y: 0, size, weight, letterSpacing });
  const bb = probe.path.getBoundingBox();
  const offsetX = cx - (bb.x1 + bb.x2) / 2;
  const offsetY = cy - (bb.y1 + bb.y2) / 2;

  const { path: p } = buildTextPathObject(str, {
    x: offsetX,
    y: offsetY,
    size,
    weight,
    letterSpacing,
  });
  const d = p.toPathData(decimalPlaces);
  if (!d) return "";

  const opAttr = opacity != null ? ` fill-opacity="${opacity}"` : "";
  return `<path d="${d}" fill="${fill}"${opAttr}/>`;
}

/**
 * Renders a sequence of styled text runs along a shared baseline (drop-in for <text> + <tspan>).
 */
export function richTextPaths(
  segments,
  { x = 0, y = 0, anchor = "start", decimalPlaces = 2 } = {}
) {
  const items = segments.filter((seg) => seg && seg.text !== undefined && seg.text !== null);
  if (items.length === 0) return "";

  const measured = items.map((seg) => {
    const str = String(seg.text);
    const w = measureText(str, {
      size: seg.size ?? 12,
      weight: seg.weight ?? 500,
      letterSpacing: seg.letterSpacing ?? 0,
    });
    return { ...seg, str, w };
  });

  const totalW = measured.reduce((acc, m) => acc + (m.dx || 0) + m.w, 0);
  let cursorX = x;
  if (anchor === "middle") cursorX = x - totalW / 2;
  else if (anchor === "end") cursorX = x - totalW;

  const out = [];
  for (const m of measured) {
    cursorX += m.dx || 0;
    if (m.str.trim()) {
      const { path: p } = buildTextPathObject(m.str, {
        x: cursorX,
        y: y + (m.dy || 0),
        size: m.size ?? 12,
        weight: m.weight ?? 500,
        letterSpacing: m.letterSpacing ?? 0,
      });
      const d = p.toPathData(decimalPlaces);
      if (d) {
        const opAttr = m.opacity != null ? ` fill-opacity="${m.opacity}"` : "";
        out.push(`<path d="${d}" fill="${m.fill}"${opAttr}/>`);
      }
    }
    cursorX += m.w;
  }

  return out.join("\n  ");
}
