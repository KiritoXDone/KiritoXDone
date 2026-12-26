const FONT_MONO = "ui-monospace, 'SF Mono', 'JetBrains Mono', 'Menlo', 'Consolas', monospace";

// The outline keeps the custom wordmark and kerning identical across platforms.
const wordmark = `
  <path d="M0 0h12v31L39 0h15L29 28l26 38H40L21 37l-9 10v19H0Z"/>
  <path d="M59 18h11v48H59ZM78 18h11v8c3-6 8-9 16-9v11c-10-1-16 4-16 14v24H78ZM111 18h11v48h-11Z"/>
  <circle cx="64.5" cy="5.5" r="6.5"/><circle cx="116.5" cy="5.5" r="6.5"/>
  <path d="M135 5h11v13h11v9h-11v23q0 7 7 7h4v9q-3 1-7 1-15 0-15-16V27h-7v-9h7Z"/>
  <path fill-rule="evenodd" d="M185 17c14 0 24 10 24 25s-10 25-24 25-24-10-24-25 10-25 24-25Zm0 9.5c-8 0-12.5 6-12.5 15.5s4.5 15.5 12.5 15.5 12.5-6 12.5-15.5-4.5-15.5-12.5-15.5Z"/>
  <path d="M209 0h14l15 23 15-23h14l-22 32 23 34h-14l-16-24-16 24h-14l23-34Z"/>
  <path fill-rule="evenodd" d="M273 0h23c21 0 33 12 33 33s-12 33-33 33h-23Zm12 10.5v45h10c14 0 21.5-7.5 21.5-22.5S309 10.5 295 10.5Z"/>`;

const point = (x, y) => `${+x.toFixed(1)} ${+y.toFixed(1)}`;

// Each strand is a phase-shifted figure eight. Use its tangent at each end
// of a segment for continuous cubic curves without a dense polygon mesh.
function strand(u) {
  const step = Math.PI / 8;
  const sample = (i) => {
    const t = i * step;
    const a = t + .44 * u;
    const b = t + 1.4 * u + .05;
    const c = 2 * t + .11 + 1.68 * u;
    const d = t + 2 * u + .4;
    const x = 180 * Math.cos(a) + 70 * Math.cos(b);
    const y = 70 * Math.sin(c) + 26 * Math.cos(d);
    const dx = (-180 * Math.sin(a) - 70 * Math.sin(b)) * step / 3;
    const dy = (140 * Math.cos(c) - 26 * Math.sin(d)) * step / 3;
    return [point(x - dx, y - dy), point(x, y), point(x + dx, y + dy)];
  };
  const [, start, handle] = sample(0);
  let path = `M${start}C${handle}`;
  for (let i = 1; i <= 16; i++) {
    const [control, end] = sample(i);
    path += `${i === 1 ? " " : "S"}${control} ${end}`;
  }
  return path + "Z";
}

export function renderWordmark(mode, compact = false) {
  const dark = mode === "dark";
  const ink = dark ? "#f5f5f6" : "#101012";
  const muted = dark ? "#aaaab0" : "#58585d";
  const [w, h] = compact ? [221, 101] : [351, 158];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img" aria-labelledby="name">
  <title id="name">KiritoXD — Agent Engineer</title>
  <g fill="${ink}" transform="${compact ? "translate(1 16) scale(.65)" : "translate(2 32) scale(.96)"}">${wordmark}
  </g>
  <g transform="${compact ? "translate(2 79)" : "translate(3 129)"}">
    <path d="m0 10 7-18h5L5 10Zm10 0 7-18h5l-7 18Z" fill="${ink}"/>
    <text x="36" y="8" fill="${muted}" font-family="${FONT_MONO}" font-size="${compact ? 17 : 19}" letter-spacing="${compact ? 1.35 : 2.5}" font-weight="500">AGENT ENGINEER</text>
  </g>
</svg>
`;
}

export function renderOrbit(mode, compact = false) {
  const dark = mode === "dark";
  const ink = dark ? "#f5f5f6" : "#101012";
  const muted = dark ? "#aaaab0" : "#58585d";
  const tones = dark ? ["#717177", "#fafafa", "#97979e", "#eeeeef"] : ["#aaaab0", "#161619", "#707076", "#101012"];
  const [w, h] = compact ? [303, 146] : [563, 223];
  const count = compact ? 19 : 33;
  const threads = Array.from({ length: count }, (_, i) =>
    `      <path d="${strand(i / (count - 1))}"/>`
  ).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">
  <style>
    .trace { display: none }
    @media (prefers-reduced-motion: no-preference) {
      .trace { display: inline; animation: orbit 22s linear infinite }
    }
    #still:target { display: none }
    @keyframes orbit { to { stroke-dashoffset: -100 } }
  </style>
  <defs>
    <linearGradient id="wire" x1="0" x2="1" y1=".3" y2=".5">
      <stop stop-color="${tones[0]}"/><stop offset=".32" stop-color="${tones[1]}"/>
      <stop offset=".55" stop-color="${tones[2]}"/><stop offset="1" stop-color="${tones[3]}"/>
    </linearGradient>
  </defs>
  <g transform="${compact ? "translate(152 73) scale(.54)" : "translate(281 111)"}">
    <path d="M-271-94v14m-7-7h14m536 171v14m-7-7h14" stroke="${muted}" opacity=".55" stroke-width="${compact ? 2 : 1}"/>
    <g stroke="url(#wire)" stroke-width="${compact ? 1.6 : 1.04}" stroke-opacity=".92">
${threads}
    </g>
    <path id="still" class="trace" d="${strand(.5)}" pathLength="100" stroke="${ink}" stroke-linecap="round" stroke-width="${compact ? 8 : 5}" stroke-dasharray=".01 99.99"/>
  </g>
</svg>
`;
}
