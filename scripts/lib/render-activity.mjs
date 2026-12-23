import { parseCompactNumber } from "./parse-cards.mjs";
import { esc, FONT_SANS } from "./theme.mjs";

const DAY = 86_400_000;
const DAYS = 14;
const metrics = [
  ["stars", "Stars"],
  ["commits", "Commits"],
  ["tokens", "Agent tokens"],
];

function totals(snapshot) {
  return {
    stars: snapshot.overview?.stats?.stars?.value,
    commits: snapshot.overview?.stats?.commits?.value,
    tokens: snapshot.tokens?.total,
  };
}

// Keep the last reading of each UTC day, even on a shallow Actions checkout.
export function updateHistory(history = [], snapshot) {
  const date = snapshot.syncedAt.slice(0, 10);
  const cutoff = Date.parse(date) - (DAYS - 1) * DAY;
  const before = history.filter((row) => row.date < date && Date.parse(row.date) >= cutoff);
  const today = { date, ...history.find((row) => row.date === date) };
  for (const [key, value] of Object.entries(totals(snapshot))) {
    if (value) today[key] = value;
  }
  if (metrics.some(([key]) => today[key])) before.push(today);
  return before;
}

function sparkline(snapshot, key, w, h, ink) {
  const end = Date.parse(snapshot.syncedAt?.slice(0, 10));
  const start = end - (DAYS - 1) * DAY;
  const points = (snapshot.history || []).filter((row) =>
    row[key] && Date.parse(row.date) >= start && Date.parse(row.date) <= end
  );
  if (points.length < 2) return "";
  const values = points.map((row) => parseCompactNumber(row[key]));
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const coords = values.map((n, i) => {
    const x = (Date.parse(points[i].date) - start) / DAY * w / (DAYS - 1);
    const y = range ? h * (1 - (n - low) / range) : h / 2;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });
  const path = "M" + coords.map((p) => p.join(" ")).join("L");
  const [x, y] = coords.at(-1);
  return `
      <path d="${path}V${h + 6}H${coords[0][0]}Z" fill="url(#fade)"/>
      <path d="${path}" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x}" cy="${y}" r="3" fill="${ink}"/>`;
}

export function renderActivity(theme, snapshot, compact = false) {
  const { inkPrimary: ink, inkSecondary: gray, surfaceBorder: rule } = theme;
  const [width, height] = compact ? [480, 138] : [960, 112];
  const data = totals(snapshot);
  const title = metrics.map(([key, name]) => `${name} ${data[key] || "—"}`).join(" · ");
  const columns = metrics.map(([key, name], i) => {
    const x = i * width / 3 + (compact ? 19 : 28);
    const value = String(data[key] || "—");
    const size = Math.min(compact ? 30 : 34, Math.floor((compact ? 122 : 139) / (.61 * value.length)));
    return `
    <g transform="translate(${x} 0)">
      <text y="${compact ? 31 : 39}" font-size="${compact ? 17 : 18}" font-weight="500" fill="${gray}">${name}</text>
      <text y="${compact ? 68 : 81}" font-size="${size}" font-weight="600" letter-spacing="-1" fill="${ink}">${esc(value)}</text>
      <g transform="${compact ? "translate(2 86)" : "translate(151 37)"}">${sparkline(snapshot, key, compact ? 116 : 106, compact ? 28 : 38, ink)}
      </g>
    </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-labelledby="title desc">
  <title id="title">${esc(title)}</title>
  <desc id="desc">Totals and their independently scaled trends over the last ${DAYS} days.</desc>
  <defs>
    <linearGradient id="fade" x2="0" y2="1">
      <stop stop-color="${ink}" stop-opacity=".12"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="15" stroke="${rule}"/>
  <path d="M${width / 3} 23V${height - 23}M${width * 2 / 3} 23V${height - 23}" stroke="${rule}"/>
  <g font-family="${FONT_SANS}" style="font-variant-numeric:tabular-nums">${columns.join("")}
  </g>
</svg>
`;
}
