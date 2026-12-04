import { textPath, textRuns, measureText } from './typography.mjs';
import { CANVAS_WIDTH, crosshair, escapeXml } from './theme.mjs';

function buildAstrolabe(cx, cy, t) {
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const angle = (i * 6 * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const isCardinal = i % 15 === 0;
    const rOuter = 74;
    const rInner = isCardinal ? 64.5 : isMajor ? 68 : 71;
    const x1 = (cx + Math.cos(angle) * rInner).toFixed(2);
    const y1 = (cy + Math.sin(angle) * rInner).toFixed(2);
    const x2 = (cx + Math.cos(angle) * rOuter).toFixed(2);
    const y2 = (cy + Math.sin(angle) * rOuter).toFixed(2);
    const sw = isCardinal ? 1.05 : isMajor ? 0.8 : 0.55;
    const stroke = isCardinal ? t.inkSecondary : isMajor ? t.inkMuted : t.inkFaint;
    const op = isCardinal ? 0.78 : isMajor ? 0.55 : 0.45;
    ticks.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${op}"/>`
    );
  }

  const star = `M${cx} ${cy - 9.5} L${cx + 2} ${cy - 2} L${cx + 9.5} ${cy} L${cx + 2} ${cy + 2} L${cx} ${cy + 9.5} L${cx - 2} ${cy + 2} L${cx - 9.5} ${cy} L${cx - 2} ${cy - 2} Z`;

  return `
  <g class="astrolabe" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="80" fill="url(#hero-orb-glow)"/>

    <!-- Precision outer dashed telemetry ring (slow CW) -->
    <g class="spin-slow">
      <circle cx="${cx}" cy="${cy}" r="82" stroke="${t.inkFaint}" stroke-width="0.75" stroke-dasharray="2 6.5" stroke-opacity="0.72"/>
      <circle cx="${cx + 82}" cy="${cy}" r="1.8" fill="${t.inkMuted}"/>
      <circle cx="${cx - 82}" cy="${cy}" r="1.8" fill="${t.inkMuted}"/>
    </g>

    <!-- Chronograph degree ticks -->
    <circle cx="${cx}" cy="${cy}" r="74" stroke="${t.hairline}" stroke-width="0.75"/>
    ${ticks.join('\n    ')}

    <!-- Cardinal optical crosshairs -->
    <line x1="${cx - 86}" y1="${cy}" x2="${cx - 25}" y2="${cy}" stroke="${t.hairline}" stroke-width="0.75"/>
    <line x1="${cx + 25}" y1="${cy}" x2="${cx + 86}" y2="${cy}" stroke="${t.hairline}" stroke-width="0.75"/>
    <line x1="${cx}" y1="${cy - 82}" x2="${cx}" y2="${cy - 25}" stroke="${t.hairline}" stroke-width="0.75"/>
    <line x1="${cx}" y1="${cy + 25}" x2="${cx}" y2="${cy + 82}" stroke="${t.hairline}" stroke-width="0.75"/>

    <!-- Orbital meridian 1 (tilted -28deg, calm rotation) -->
    <g class="spin-med">
      <ellipse cx="${cx}" cy="${cy}" rx="71" ry="25" transform="rotate(-28 ${cx} ${cy})" stroke="${t.wireframe}" stroke-width="0.85" stroke-opacity="${t.wireframeStrong}"/>
      <circle cx="${(cx + 62.69).toFixed(2)}" cy="${(cy - 33.33).toFixed(2)}" r="2.2" fill="${t.inkPrimary}" fill-opacity="0.85"/>
    </g>

    <!-- Orbital meridian 2 (tilted +34deg, counter-rotation with vermilion beacon) -->
    <g class="spin-rev">
      <ellipse cx="${cx}" cy="${cy}" rx="69" ry="29" transform="rotate(34 ${cx} ${cy})" stroke="${t.wireframe}" stroke-width="0.8" stroke-dasharray="136 16 10 16" stroke-opacity="${t.wireframeStrong}"/>
      <circle cx="${(cx - 57.2).toFixed(2)}" cy="${(cy - 38.58).toFixed(2)}" r="6" fill="${t.accent}" fill-opacity="0.2" class="pulse-halo"/>
      <circle cx="${(cx - 57.2).toFixed(2)}" cy="${(cy - 38.58).toFixed(2)}" r="2.7" fill="${t.accent}"/>
    </g>

    <!-- Inner precision dashed calibration ring -->
    <circle cx="${cx}" cy="${cy}" r="45" stroke="${t.inkFaint}" stroke-width="0.7" stroke-dasharray="1 4" stroke-opacity="0.75"/>

    <!-- Core aperture -->
    <circle cx="${cx}" cy="${cy}" r="20" fill="${t.canvas}" fill-opacity="0.75" stroke="${t.borderStrong}" stroke-width="0.9"/>
    <circle cx="${cx}" cy="${cy}" r="15" stroke="${t.hairline}" stroke-width="0.65"/>
    <path d="${star}" fill="${t.inkPrimary}" fill-opacity="0.92"/>
    <circle cx="${cx}" cy="${cy}" r="1.8" fill="${t.accent}"/>
  </g>
  `;
}

export function renderHero(t) {
  const W = CANVAS_WIDTH; // 762
  const H = 256;
  const orbCx = 638;
  const orbCy = 128;

  const title = 'KiritoXD — Link Start';

  const kiritoW = measureText('Kirito', { font: 'serif', size: 86, tracking: -1.3 });
  const xdW = measureText('XD', { font: 'serifItalic', size: 86, tracking: -0.5 });
  const dotX = Math.round(25 + kiritoW + 2 + xdW + 7);

  const wordmark = textRuns(
    [
      { text: 'Kirito', font: 'serif', size: 86, fill: t.inkPrimary, tracking: -1.3, precision: 2 },
      { text: 'XD', font: 'serifItalic', size: 86, fill: t.inkPrimary, tracking: -0.5, dx: 2, precision: 2 },
    ],
    { x: 25, y: 126, align: 'left' }
  );

  const handleTag = textPath('@KIRITOXDONE', {
    x: 25,
    y: 154,
    font: 'monoMedium',
    size: 9.5,
    fill: t.inkMuted,
    tracking: 2.0,
  });

  const roleTag = textPath('AI AGENT ENGINEER  ·  OPEN-SOURCE TOOLING', {
    x: 156,
    y: 154,
    font: 'monoMedium',
    size: 9.5,
    fill: t.accent,
    tracking: 1.5,
  });

  const thesis1 = textPath('Engineering AI coding agents, orchestration systems & MCP tooling.', {
    x: 25,
    y: 190,
    font: 'sansMedium',
    size: 13.5,
    fill: t.inkPrimary,
    tracking: -0.15,
  });

  const thesis2 = textPath('Crafting native Android apps with Compose & Miuix on the side.', {
    x: 25,
    y: 211,
    font: 'sans',
    size: 13,
    fill: t.inkSecondary,
    tracking: -0.1,
  });

  const eyebrowLeft = textPath('SYS.01  //  LINK START', {
    x: 38,
    y: 22.5,
    font: 'monoSemi',
    size: 9,
    fill: t.inkPrimary,
    tracking: 2.1,
  });

  const eyebrowMid = textPath('EST. 2019  //  ACTIVE', {
    x: 392,
    y: 22.5,
    font: 'mono',
    size: 8.5,
    fill: t.inkMuted,
    tracking: 1.8,
    align: 'center',
  });

  const eyebrowRight = textPath('GITHUB.COM/KIRITOXDONE', {
    x: W - 25,
    y: 22.5,
    font: 'mono',
    size: 8.5,
    fill: t.inkMuted,
    tracking: 1.5,
    align: 'right',
  });

  const orbCaption = textPath('NODE 01  ·  LINK START', {
    x: orbCx,
    y: 224,
    font: 'mono',
    size: 8,
    fill: t.inkMuted,
    tracking: 1.8,
    align: 'center',
  });

  const bottomLeft = textPath('MONOLITH  ·  TELEMETRY EDITION', {
    x: 25,
    y: 249.5,
    font: 'mono',
    size: 8,
    fill: t.inkMuted,
    tracking: 1.7,
  });

  const bottomRight = textPath('EXTENDED STATS LIVE', {
    x: W - 25,
    y: 249.5,
    font: 'monoMedium',
    size: 8,
    fill: t.inkSecondary,
    tracking: 1.8,
    align: 'right',
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <desc>Editorial architectural masthead for KiritoXD (KiritoXDone) — AI agent developer, coding agent orchestration and MCP tooling, with Android as a side craft.</desc>
  <defs>
    <radialGradient id="hero-orb-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.name === 'dark' ? '0.10' : '0.06'}"/>
      <stop offset="55%" stop-color="${t.inkPrimary}" stop-opacity="${t.name === 'dark' ? '0.035' : '0.02'}"/>
      <stop offset="100%" stop-color="${t.canvas}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hero-rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.borderStrong}" stop-opacity="0.85"/>
      <stop offset="65%" stop-color="${t.hairline}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.borderStrong}" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <style>
    @keyframes spinCW {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes spinCCW {
      from { transform: rotate(360deg); }
      to { transform: rotate(0deg); }
    }
    @keyframes pulseBeacon {
      0%, 100% { opacity: 0.9; transform: scale(1); }
      50% { opacity: 0.25; transform: scale(1.65); }
    }
    .spin-slow {
      transform-origin: ${orbCx}px ${orbCy}px;
      animation: spinCW 88s linear infinite;
    }
    .spin-med {
      transform-origin: ${orbCx}px ${orbCy}px;
      animation: spinCW 42s linear infinite;
    }
    .spin-rev {
      transform-origin: ${orbCx}px ${orbCy}px;
      animation: spinCCW 58s linear infinite;
    }
    .live-pulse {
      transform-origin: 28px 19px;
      animation: pulseBeacon 2.8s ease-in-out infinite;
    }
    .pulse-halo {
      transform-origin: ${(orbCx - 57.2).toFixed(2)}px ${(orbCy - 38.58).toFixed(2)}px;
      animation: pulseBeacon 3.4s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .spin-slow, .spin-med, .spin-rev, .live-pulse, .pulse-halo { animation: none; }
    }
  </style>

  <!-- Corner architectural registration crosshairs aligned flush to 762 grid -->
  ${crosshair(4.5, 4.5, 3.8, t.inkFaint, 0.85)}
  ${crosshair(W - 4.5, 4.5, 3.8, t.inkFaint, 0.85)}
  ${crosshair(4.5, H - 4.5, 3.8, t.inkFaint, 0.85)}
  ${crosshair(W - 4.5, H - 4.5, 3.8, t.inkFaint, 0.85)}

  <!-- Top telemetry rail -->
  <circle cx="28" cy="19" r="4.6" fill="${t.accent}" fill-opacity="0.22" class="live-pulse"/>
  <circle cx="28" cy="19" r="2.2" fill="${t.accent}"/>
  ${eyebrowLeft}
  ${eyebrowMid}
  ${eyebrowRight}
  <line x1="0" y1="34" x2="${W}" y2="34" stroke="url(#hero-rule)" stroke-width="0.9"/>

  <!-- Subtle vertical architectural column separator -->
  <line x1="518" y1="48" x2="518" y2="222" stroke="${t.hairline}" stroke-width="0.85" stroke-dasharray="2 5"/>

  <!-- Left column: monumental editorial wordmark & positioning -->
  ${wordmark}
  <rect x="${dotX}" y="119.5" width="6" height="6" fill="${t.accent}"/>
  <line x1="142" y1="150.5" x2="148" y2="150.5" stroke="${t.borderStrong}" stroke-width="1"/>
  ${handleTag}
  ${roleTag}

  <!-- Surgical vermilion rule separating identity from thesis -->
  <line x1="25" y1="168" x2="60" y2="168" stroke="${t.accent}" stroke-width="1.5"/>
  <line x1="64" y1="168" x2="486" y2="168" stroke="${t.hairline}" stroke-width="0.75"/>

  ${thesis1}
  ${thesis2}

  <!-- Right column: kinetic orbital astrolabe -->
  ${buildAstrolabe(orbCx, orbCy, t)}
  ${orbCaption}

  <!-- Bottom hairline & edition colophon -->
  <line x1="0" y1="236" x2="${W}" y2="236" stroke="url(#hero-rule)" stroke-width="0.9"/>
  ${bottomLeft}
  ${bottomRight}
</svg>`;
}
