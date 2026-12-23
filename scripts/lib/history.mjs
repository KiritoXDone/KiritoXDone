const DAY = 86_400_000;

// Keep one measured value per metric and UTC date. A failed source leaves a
// gap for that day instead of copying yesterday's measurement.
export function updateHistory(history = [], { syncedAt, overview, tokens }) {
  const date = syncedAt.slice(0, 10);
  const cutoff = Date.parse(date) - 13 * DAY;
  const rows = history.filter((row) => row.date < date && Date.parse(row.date) >= cutoff);
  const today = { date, ...history.find((row) => row.date === date) };
  const stats = overview?.stats;
  const counts = { ...today.counts };
  const readings = [
    ["stars", stats?.stars?.value, stats?.stars?.count],
    ["commits", stats?.commits?.value, stats?.commits?.count],
    ["tokens", tokens?.total, tokens?.count],
  ];
  for (const [key, label, count] of readings) {
    if (!label) continue;
    today[key] = label;
    if (count !== undefined) counts[key] = count;
    else delete counts[key];
  }
  if (Object.keys(counts).length) today.counts = counts;
  else delete today.counts;
  if (today.stars || today.commits || today.tokens) rows.push(today);
  return rows;
}
