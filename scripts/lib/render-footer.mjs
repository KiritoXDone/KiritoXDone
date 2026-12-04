import { textPath, measureText } from './typography.mjs';
import { CANVAS_WIDTH, BENTO_SPINE_X, cardSurfaceDefs, cardFrame, escapeXml } from './theme.mjs';

export function renderSectionHeader({ index, title, rightLabel }, t) {
  const W = CANVAS_WIDTH; // 762
  const H = 30;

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
  ${textPath(idxText, { x: 2, y: 19.5, font: 'monoSemi', size: 9.5, fill: t.accent, tracking: 1.4 })}
  ${textPath(slashText, { x: 2 + idxW, y: 19.5, font: 'mono', size: 9.5, fill: t.inkFaint, tracking: 0.5 })}
  ${textPath(title, { x: 2 + idxW + slashW, y: 19.5, font: 'monoSemi', size: 9.5, fill: t.inkPrimary, tracking: 2.0 })}
  <line x1="${lineStart}" y1="16" x2="${lineEnd}" y2="16" stroke="${t.hairline}" stroke-width="0.9"/>
  ${textPath(rightLabel, { x: W - 2, y: 19.5, font: 'mono', size: 8.5, fill: t.inkMuted, tracking: 1.6, align: 'right' })}
</svg>`;
}

/**
 * Architectural Technical Specification Plate (762 x 92)
 * Center divider locked to x=392 — the exact Bento spine shared with
 * ghfind, overview, and tokens cards from github-stats-extended.
 */
export function renderSpecPlate(t) {
  const W = CANVAS_WIDTH; // 762
  const H = 92;
  const id = `spec-plate-${t.name}`;

  const cols = [
    { x: 25, num: '01', label: 'AGENT CORE', line1: 'Coding Agents', line2: 'Harnesses · Runtimes' },
    { x: 208, num: '02', label: 'TOOLING', line1: 'TypeScript · MCP', line2: 'Skills · Open Source' },
    { x: 412, num: '03', label: 'EDGE & OPS', line1: 'Cloudflare Workers', line2: 'D1 · FreeBSD' },
    { x: 590, num: '04', label: 'SIDE CRAFT', line1: 'Kotlin · Compose', line2: 'Android · Miuix' },
  ];

  const dividers = [
    `<line x1="192" y1="18" x2="192" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.85"/>`,
    // Primary unified Bento spine at x=392
    `<line x1="${BENTO_SPINE_X}" y1="14" x2="${BENTO_SPINE_X}" y2="${H - 14}" stroke="${t.border}" stroke-width="1"/>`,
    `<line x1="574" y1="18" x2="574" y2="${H - 18}" stroke="${t.hairline}" stroke-width="0.85"/>`,
  ].join('\n  ');

  const colSvg = cols
    .map(
      (c, idx) => `
      ${textPath(c.num, { x: c.x, y: 29, font: 'monoSemi', size: 8.5, fill: idx === 0 ? t.accent : t.inkSecondary, tracking: 1.2 })}
      ${textPath(c.label, { x: c.x + 20, y: 29, font: 'monoSemi', size: 8.5, fill: t.inkMuted, tracking: 1.6 })}
      ${textPath(c.line1, { x: c.x, y: 53, font: 'sansMedium', size: 12.5, fill: t.inkPrimary, tracking: -0.1 })}
      ${textPath(c.line2, { x: c.x, y: 70, font: 'sans', size: 11, fill: t.inkSecondary })}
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
    `<path d="M21.4 14.3l-1.9 9c-.15.64-.51.79-1.03.49l-2.85-2.1-1.38 1.32c-.15.15-.28.28-.57.28l.2-2.9 5.28-4.78c.23-.2-.05-.32-.35-.12l-6.53 4.11-2.82-.88c-.6-.19-.62-.6.13-.9l11.01-4.24c.51-.19.95.13.81.72z" fill="${color}"/>`,
  afdian: (color) =>
    `<path d="M17.8 12.8L12.1 19.9h4.2l-1 5.1 5.7-7.1h-4.2l1-5.1z" fill="${color}"/>`,
  tokens: (color) =>
    `<path d="M16.5 13.1 L20.4 17 L16.5 20.9 L12.6 17 Z M16.5 22.1 L19.6 25.1 L13.4 25.1 Z" fill="${color}"/>`,
  ghfind: (color) =>
    `<circle cx="15.8" cy="17.6" r="4.2" stroke="${color}" stroke-width="1.4" fill="none"/><line x1="18.9" y1="20.7" x2="21.9" y2="23.7" stroke="${color}" stroke-width="1.45" stroke-linecap="round"/>`,
};

/**
 * 4 Hardware Action Keys (184 x 38) aligned cleanly across the 762px grid.
 */
export function renderLinkButtons(t) {
  const W = 184;
  const H = 38;

  const links = [
    { id: 'telegram', label: 'Telegram', handle: '@kiritoxd', accentDot: false },
    { id: 'afdian', label: 'Afdian', handle: 'sponsor', accentDot: false },
    { id: 'tokens', label: 'tokens.ci', handle: 'compute', accentDot: true },
    { id: 'ghfind', label: 'ghfind', handle: 'score', accentDot: false },
  ];

  return links.map((l) => {
    const id = `btn-${l.id}-${t.name}`;
    const iconColor = l.accentDot ? t.accent : t.inkPrimary;
    const arrow = `<path d="M${W - 19} 22 L${W - 13} 16 M${W - 17.5} 16 H${W - 13} V20.5" stroke="${t.inkMuted}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${escapeXml(`${l.label} — ${l.handle}`)}">
  <title>${escapeXml(l.label)}</title>
  <defs>
    ${cardSurfaceDefs(id, t)}
  </defs>
  ${cardFrame(W, H, id, t, 10)}
  ${LINK_ICONS[l.id](iconColor)}
  ${textPath(l.label, { x: 30, y: 22.8, font: 'sansMedium', size: 11.5, fill: t.inkPrimary, tracking: -0.1 })}
  ${textPath(l.handle, { x: W - 26, y: 22.3, font: 'mono', size: 8, fill: t.inkMuted, tracking: 0.6, align: 'right' })}
  ${arrow}
</svg>`;
    return { id: l.id, svg };
  });
}

/**
 * Editorial Colophon Footer (762 x 36) — hands off seamlessly to GitHub Pinned Repositories below.
 */
export function renderFooter(t) {
  const W = CANVAS_WIDTH; // 762
  const H = 36;

  // Clean architectural downward arrow
  const downArrow = `<path d="M${W - 5} 19.5 V26.5 M${W - 8} 23.5 L${W - 5} 26.5 L${W - 2} 23.5" stroke="${t.accent}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="KiritoXD Colophon — Pinned repositories below">
  <title>Colophon</title>
  <line x1="0" y1="6" x2="${W}" y2="6" stroke="${t.hairline}" stroke-width="0.9"/>
  ${textPath('KIRITOXD  //  LINK START', { x: 2, y: 26, font: 'mono', size: 8, fill: t.inkMuted, tracking: 1.8 })}
  <path d="M${BENTO_SPINE_X} 20 L${BENTO_SPINE_X + 3} 23 L${BENTO_SPINE_X} 26 L${BENTO_SPINE_X - 3} 23 Z" fill="${t.accent}"/>
  ${textPath('PINNED REPOSITORIES', { x: W - 16, y: 26, font: 'monoMedium', size: 8, fill: t.inkSecondary, tracking: 1.6, align: 'right' })}
  ${downArrow}
</svg>`;
}
