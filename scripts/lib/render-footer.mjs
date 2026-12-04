import { textPath, measureText } from './typography.mjs';
import { CANVAS_WIDTH, BENTO_SPINE_X, cardSurfaceDefs, cardFrame, escapeXml } from './theme.mjs';

export function renderSectionHeader({ index, title, rightLabel }, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 32;

  const idxText = `${index}`;
  const slashText = ' / ';
  const idxW = measureText(idxText, { font: 'monoSemi', size: 9.5, tracking: 1.4 });
  const slashW = measureText(slashText, { font: 'mono', size: 9.5, tracking: 0.5 });
  const titleW = measureText(title, { font: 'monoSemi', size: 9.5, tracking: 2.0 });
  const rightW = measureText(rightLabel, { font: 'mono', size: 8.5, tracking: 1.6 });

  const lineStart = Math.round(idxW + slashW + titleW + 16);
  const lineEnd = Math.round(W - rightW - 16);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${escapeXml(`${index} ${title}`)}">
  <title>${escapeXml(`${index} / ${title}`)}</title>
  ${textPath(idxText, { x: 2, y: 20.5, font: 'monoSemi', size: 9.5, fill: t.accent, tracking: 1.4 })}
  ${textPath(slashText, { x: 2 + idxW, y: 20.5, font: 'mono', size: 9.5, fill: t.inkFaint, tracking: 0.5 })}
  ${textPath(title, { x: 2 + idxW + slashW, y: 20.5, font: 'monoSemi', size: 9.5, fill: t.inkPrimary, tracking: 2.0 })}
  <line x1="${lineStart}" y1="17" x2="${lineEnd}" y2="17" stroke="${t.hairline}" stroke-width="0.9"/>
  ${textPath(rightLabel, { x: W - 2, y: 20.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 1.6, align: 'right' })}
</svg>`;
}

/**
 * Architectural Technical Specification Plate (840 x 96)
 * Center divider locked to x=432 — the exact Bento spine shared across all telemetry decks.
 */
export function renderSpecPlate(t) {
  const W = CANVAS_WIDTH; // 840
  const H = 96;
  const id = `spec-plate-${t.name}`;

  const cols = [
    { x: 26, num: '01', label: 'AGENT CORE', line1: 'Coding Agents', line2: 'Harnesses · Runtimes' },
    { x: 230, num: '02', label: 'TOOLING', line1: 'TypeScript · MCP', line2: 'Skills · Open Source' },
    { x: 454, num: '03', label: 'EDGE & OPS', line1: 'Cloudflare Workers', line2: 'D1 · FreeBSD' },
    { x: 652, num: '04', label: 'SIDE CRAFT', line1: 'Kotlin · Compose', line2: 'Android · Miuix' },
  ];

  const dividers = [
    `<line x1="212" y1="18" x2="212" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.85"/>`,
    `<line x1="${BENTO_SPINE_X}" y1="14" x2="${BENTO_SPINE_X}" y2="${H - 14}" stroke="${t.border}" stroke-width="1"/>`,
    `<line x1="634" y1="18" x2="634" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.85"/>`,
  ].join('\n  ');

  const colSvg = cols
    .map(
      (c, idx) => `
      ${textPath(c.num, { x: c.x, y: 30, font: 'monoSemi', size: 8.5, fill: idx === 0 ? t.accent : t.inkSecondary, tracking: 1.2 })}
      ${textPath(c.label, { x: c.x + 21, y: 30, font: 'monoSemi', size: 8.5, fill: t.inkMuted, tracking: 1.6 })}
      ${textPath(c.line1, { x: c.x, y: 55, font: 'sansMedium', size: 13, fill: t.inkPrimary, tracking: -0.1 })}
      ${textPath(c.line2, { x: c.x, y: 73, font: 'sans', size: 11.5, fill: t.inkSecondary })}
      `
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="Technical Specification — Agent Core, Tooling, Edge Ops, Side Craft">
  <title>Technical Specification</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
  </defs>
  ${cardFrame(W, H, id, t, 12)}
  ${dividers}
  ${colSvg}
</svg>`;
}

const LINK_ICONS = {
  telegram: (color) =>
    `<path d="M22.8 14.8l-2 9.4c-.15.67-.54.83-1.08.51l-2.98-2.2-1.44 1.38c-.16.16-.3.29-.6.29l.21-3.04 5.54-5c.24-.21-.05-.33-.37-.12l-6.85 4.31-2.95-.92c-.63-.2-.65-.63.14-.94l11.54-4.45c.54-.2 1 .14.84.78z" fill="${color}"/>`,
  afdian: (color) =>
    `<path d="M18.8 13.1L12.8 20.6h4.4l-1.1 5.4 6-7.5h-4.4l1.1-5.4z" fill="${color}"/>`,
  tokens: (color) =>
    `<path d="M17.5 13.5 L21.6 17.6 L17.5 21.7 L13.4 17.6 Z M17.5 23 L20.8 26.2 L14.2 26.2 Z" fill="${color}"/>`,
  ghfind: (color) =>
    `<circle cx="16.8" cy="18.2" r="4.4" stroke="${color}" stroke-width="1.45" fill="none"/><line x1="20.1" y1="21.5" x2="23.2" y2="24.6" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`,
};

/**
 * 4 Hardware Action Keys (202 x 39) aligned across the 840px grid.
 */
export function renderLinkButtons(t) {
  const W = 202;
  const H = 39;

  const links = [
    { id: 'telegram', label: 'Telegram', handle: '@kiritoxd', accentDot: false },
    { id: 'afdian', label: 'Afdian', handle: 'sponsor', accentDot: false },
    { id: 'tokens', label: 'tokens.ci', handle: 'compute', accentDot: true },
    { id: 'ghfind', label: 'ghfind', handle: 'score', accentDot: false },
  ];

  return links.map((l) => {
    const id = `btn-${l.id}-${t.name}`;
    const iconColor = l.accentDot ? t.accent : t.inkPrimary;
    const arrow = `<path d="M${W - 20} 22.8 L${W - 14} 16.8 M${W - 18.5} 16.8 H${W - 14} V21.3" stroke="${t.inkMuted}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${escapeXml(`${l.label} — ${l.handle}`)}">
  <title>${escapeXml(l.label)}</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
  </defs>
  ${cardFrame(W, H, id, t, 10)}
  ${LINK_ICONS[l.id](iconColor)}
  ${textPath(l.label, { x: 32, y: 23.4, font: 'sansMedium', size: 11.8, fill: t.inkPrimary, tracking: -0.1 })}
  ${textPath(l.handle, { x: W - 28, y: 22.9, font: 'mono', size: 8.2, fill: t.inkMuted, tracking: 0.7, align: 'right' })}
  ${arrow}
</svg>`;
    return { id: l.id, svg };
  });
}

/**
 * Editorial Colophon Footer (840 x 38)
 */
export function renderFooter(t) {
  const W = CANVAS_WIDTH; // 840
  const H = 38;

  const downArrow = `<path d="M${W - 5} 20.5 V27.5 M${W - 8} 24.5 L${W - 5} 27.5 L${W - 2} 24.5" stroke="${t.accent}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="KiritoXD Colophon — Pinned repositories below">
  <title>Colophon</title>
  <line x1="0" y1="6" x2="${W}" y2="6" stroke="${t.hairline}" stroke-width="0.9"/>
  ${textPath('KIRITOXD  //  LINK START', { x: 2, y: 27, font: 'mono', size: 8.2, fill: t.inkMuted, tracking: 1.8 })}
  <path d="M${BENTO_SPINE_X} 21 L${BENTO_SPINE_X + 3.2} 24.2 L${BENTO_SPINE_X} 27.4 L${BENTO_SPINE_X - 3.2} 24.2 Z" fill="${t.accent}"/>
  ${textPath('PINNED REPOSITORIES', { x: W - 16, y: 27, font: 'monoMedium', size: 8.2, fill: t.inkSecondary, tracking: 1.6, align: 'right' })}
  ${downArrow}
</svg>`;
}
