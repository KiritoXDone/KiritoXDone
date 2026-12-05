import { textPath, textRuns, measureText } from './typography.mjs';
import { CANVAS_WIDTH, BENTO_SPINE_X, crosshair, escapeXml } from './theme.mjs';

function buildAstrolabe(cx, cy, t) {
  const rTicksOuter = 80;
  const rOuterRing = 88;
  const rCore = 22;

  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const angle = (i * 6 * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const isCardinal = i % 15 === 0;
    const rInner = isCardinal ? 70 : isMajor ? 73.5 : 76.5;
    const x1 = (cx + Math.cos(angle) * rInner).toFixed(2);
    const y1 = (cy + Math.sin(angle) * rInner).toFixed(2);
    const x2 = (cx + Math.cos(angle) * rTicksOuter).toFixed(2);
    const y2 = (cy + Math.sin(angle) * rTicksOuter).toFixed(2);
    const sw = isCardinal ? 1.05 : isMajor ? 0.8 : 0.55;
    const stroke = isCardinal ? t.inkSecondary : isMajor ? t.inkMuted : t.inkFaint;
    const op = isCardinal ? 0.78 : isMajor ? 0.55 : 0.45;
    ticks.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${op}"/>`
    );
  }

  // Exact vertex coordinates on the two continuous tilted orbital ellipses:
  // Meridian 1: rx=76, ry=27, rotated -28deg -> right vertex (+76, 0) rotated by -28deg
  const rad1 = (-28 * Math.PI) / 180;
  const m1x = (cx + 76 * Math.cos(rad1)).toFixed(2);
  const m1y = (cy + 76 * Math.sin(rad1)).toFixed(2);

  // Meridian 2: rx=76, ry=30, rotated +34deg -> left vertex (-76, 0) rotated by +34deg
  const rad2 = (34 * Math.PI) / 180;
  const m2x = (cx - 76 * Math.cos(rad2)).toFixed(2);
  const m2y = (cy - 76 * Math.sin(rad2)).toFixed(2);

  const star = `M${cx} ${cy - 10} L${cx + 2.1} ${cy - 2.1} L${cx + 10} ${cy} L${cx + 2.1} ${cy + 2.1} L${cx} ${cy + 10} L${cx - 2.1} ${cy + 2.1} L${cx - 10} ${cy} L${cx - 2.1} ${cy - 2.1} Z`;

  return `
  <g class="astrolabe" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="86" fill="url(#hero-orb-glow)"/>

    <!-- Outer continuous precision bezel ring + twin opposite calibration nodes (slow CW) -->
    <g class="spin-slow">
      <circle cx="${cx}" cy="${cy}" r="${rOuterRing}" stroke="${t.hairline}" stroke-width="0.85"/>
      <circle cx="${cx + rOuterRing}" cy="${cy}" r="2" fill="${t.inkMuted}"/>
      <circle cx="${cx - rOuterRing}" cy="${cy}" r="2" fill="${t.inkMuted}"/>
      <circle cx="${cx}" cy="${cy - rOuterRing}" r="1.4" fill="${t.inkFaint}"/>
      <circle cx="${cx}" cy="${cy + rOuterRing}" r="1.4" fill="${t.inkFaint}"/>
    </g>

    <!-- Chronograph degree ring & ticks (fully joined) -->
    <circle cx="${cx}" cy="${cy}" r="${rTicksOuter}" stroke="${t.border}" stroke-width="0.8"/>
    ${ticks.join('\n    ')}

    <!-- Cardinal optical crosshairs locked flush between core aperture (r=22) and outer bezel (r=88) -->
    <line x1="${cx - rOuterRing}" y1="${cy}" x2="${cx - rCore}" y2="${cy}" stroke="${t.hairline}" stroke-width="0.75"/>
    <line x1="${cx + rCore}" y1="${cy}" x2="${cx + rOuterRing}" y2="${cy}" stroke="${t.hairline}" stroke-width="0.75"/>
    <line x1="${cx}" y1="${cy - rOuterRing}" x2="${cx}" y2="${cy - rCore}" stroke="${t.hairline}" stroke-width="0.75"/>
    <line x1="${cx}" y1="${cy + rCore}" x2="${cx}" y2="${cy + rOuterRing}" stroke="${t.hairline}" stroke-width="0.75"/>

    <!-- Inner continuous calibration ring -->
    <circle cx="${cx}" cy="${cy}" r="50" stroke="${t.hairline}" stroke-width="0.75" stroke-opacity="0.9"/>

    <!-- Orbital meridian 1 (continuous closed ellipse, calm CW rotation) -->
    <g class="spin-med">
      <ellipse cx="${cx}" cy="${cy}" rx="76" ry="27" transform="rotate(-28 ${cx} ${cy})" stroke="${t.wireframe}" stroke-width="0.9" stroke-opacity="${t.wireframeStrong}"/>
      <circle cx="${m1x}" cy="${m1y}" r="2.5" fill="${t.inkPrimary}" fill-opacity="0.9"/>
    </g>

    <!-- Orbital meridian 2 (continuous closed ellipse, calm CCW rotation with Signal Vermilion node) -->
    <g class="spin-rev">
      <ellipse cx="${cx}" cy="${cy}" rx="76" ry="30" transform="rotate(34 ${cx} ${cy})" stroke="${t.wireframe}" stroke-width="0.9" stroke-opacity="${t.wireframeStrong}"/>
      <circle cx="${m2x}" cy="${m2y}" r="6.5" fill="${t.accent}" fill-opacity="0.22" class="beacon-glow"/>
      <circle cx="${m2x}" cy="${m2y}" r="2.8" fill="${t.accent}"/>
    </g>

    <!-- Core aperture -->
    <circle cx="${cx}" cy="${cy}" r="${rCore}" fill="${t.canvas}" fill-opacity="0.82" stroke="${t.borderStrong}" stroke-width="0.95"/>
    <circle cx="${cx}" cy="${cy}" r="16.5" stroke="${t.hairline}" stroke-width="0.7"/>
    <path d="${star}" fill="${t.inkPrimary}" fill-opacity="0.94"/>
    <circle cx="${cx}" cy="${cy}" r="1.9" fill="${t.accent}"/>
  </g>
  `;
}

export function renderHero(data, t) {
  const W = CANVAS_WIDTH; // 840
  const H = 274;
  const orbCx = 706;
  const orbCy = 136;

  const title = 'KiritoXD — Link Start';
  const syncStamp = (data?.syncedAt || new Date().toISOString()).slice(0, 10).replace(/-/g, '.');

  const kiritoW = measureText('Kirito', { font: 'serif', size: 92, tracking: -1.4 });
  const xdW = measureText('XD', { font: 'serifItalic', size: 92, tracking: -0.5 });
  const dotX = Math.round(26 + kiritoW + 2 + xdW + 7.5);

  const wordmark = textRuns(
    [
      { text: 'Kirito', font: 'serif', size: 92, fill: t.inkPrimary, tracking: -1.4, precision: 2 },
      { text: 'XD', font: 'serifItalic', size: 92, fill: t.inkPrimary, tracking: -0.5, dx: 2, precision: 2 },
    ],
    { x: 26, y: 136, align: 'left' }
  );

  const handleTag = textPath('@KIRITOXDONE', {
    x: 26,
    y: 165,
    font: 'monoMedium',
    size: 10,
    fill: t.inkMuted,
    tracking: 2.1,
  });

  const roleTag = textPath('AI AGENT ENGINEER  ·  OPEN-SOURCE TOOLING', {
    x: 164,
    y: 165,
    font: 'monoMedium',
    size: 9.5,
    fill: t.accent,
    tracking: 1.6,
  });

  const thesis1 = textPath('Engineering AI coding agents, orchestration systems & MCP tooling.', {
    x: 26,
    y: 202,
    font: 'sansMedium',
    size: 14,
    fill: t.inkPrimary,
    tracking: -0.15,
  });

  const thesis2 = textPath('Crafting native Android apps with Compose & Miuix on the side.', {
    x: 26,
    y: 224,
    font: 'sans',
    size: 13.5,
    fill: t.inkSecondary,
    tracking: -0.1,
  });

  const eyebrowLeft = textPath('SYS.01  //  LINK START', {
    x: 40,
    y: 23.5,
    font: 'monoSemi',
    size: 9.5,
    fill: t.inkPrimary,
    tracking: 2.1,
  });

  const eyebrowMid = textPath('EST. 2019  //  ACTIVE', {
    x: BENTO_SPINE_X,
    y: 23.5,
    font: 'mono',
    size: 8.5,
    fill: t.inkMuted,
    tracking: 1.8,
    align: 'center',
  });

  const eyebrowRight = textPath(`SYNCED · ${syncStamp}`, {
    x: W - 26,
    y: 23.5,
    font: 'mono',
    size: 8.5,
    fill: t.inkMuted,
    tracking: 1.5,
    align: 'right',
  });

  const orbCaption = textPath('NODE 01  ·  LINK START', {
    x: orbCx,
    y: 240,
    font: 'mono',
    size: 8,
    fill: t.inkMuted,
    tracking: 1.8,
    align: 'center',
  });

  const bottomLeft = textPath('MONOLITH  ·  TELEMETRY EDITION', {
    x: 26,
    y: 267,
    font: 'mono',
    size: 8.5,
    fill: t.inkMuted,
    tracking: 1.7,
  });

  const bottomRight = textPath('SOURCE  ·  EXTENDED STATS', {
    x: W - 26,
    y: 267,
    font: 'monoMedium',
    size: 8.5,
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
      0%, 100% { opacity: 0.85; transform: scale(1); }
      50% { opacity: 0.25; transform: scale(1.6); }
    }
    @keyframes glowBreath {
      0%, 100% { opacity: 0.32; }
      50% { opacity: 0.08; }
    }
    .spin-slow {
      transform-box: view-box;
      transform-origin: ${orbCx}px ${orbCy}px;
      animation: spinCW 88s linear infinite;
    }
    .spin-med {
      transform-box: view-box;
      transform-origin: ${orbCx}px ${orbCy}px;
      animation: spinCW 42s linear infinite;
    }
    .spin-rev {
      transform-box: view-box;
      transform-origin: ${orbCx}px ${orbCy}px;
      animation: spinCCW 58s linear infinite;
    }
    .live-pulse {
      transform-box: view-box;
      transform-origin: 29px 20px;
      animation: pulseBeacon 2.8s ease-in-out infinite;
    }
    .beacon-glow {
      animation: glowBreath 3s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .spin-slow, .spin-med, .spin-rev, .live-pulse, .beacon-glow { animation: none; }
    }
  </style>

  ${crosshair(4.5, 4.5, 3.8, t.inkFaint, 0.85)}
  ${crosshair(W - 4.5, 4.5, 3.8, t.inkFaint, 0.85)}
  ${crosshair(4.5, H - 4.5, 3.8, t.inkFaint, 0.85)}
  ${crosshair(W - 4.5, H - 4.5, 3.8, t.inkFaint, 0.85)}

  <circle cx="29" cy="20" r="4.8" fill="${t.accent}" fill-opacity="0.22" class="live-pulse"/>
  <circle cx="29" cy="20" r="2.3" fill="${t.accent}"/>
  ${eyebrowLeft}
  ${eyebrowMid}
  ${eyebrowRight}
  <line x1="0" y1="36" x2="${W}" y2="36" stroke="url(#hero-rule)" stroke-width="0.9"/>

  <line x1="572" y1="50" x2="572" y2="238" stroke="${t.hairline}" stroke-width="0.85" stroke-dasharray="2 5"/>

  ${wordmark}
  <rect x="${dotX}" y="129.5" width="6.2" height="6.2" fill="${t.accent}"/>
  <line x1="150" y1="161.5" x2="156" y2="161.5" stroke="${t.borderStrong}" stroke-width="1"/>
  ${handleTag}
  ${roleTag}

  <line x1="26" y1="180" x2="62" y2="180" stroke="${t.accent}" stroke-width="1.6"/>
  <line x1="66" y1="180" x2="532" y2="180" stroke="${t.hairline}" stroke-width="0.75"/>

  ${thesis1}
  ${thesis2}

  ${buildAstrolabe(orbCx, orbCy, t)}
  ${orbCaption}

  <line x1="0" y1="252" x2="${W}" y2="252" stroke="url(#hero-rule)" stroke-width="0.9"/>
  ${bottomLeft}
  ${bottomRight}
</svg>`;
}
