const DAY = 86_400_000;

// Keep one complete reading per UTC day, leaving missed days empty.
export function updateHistory(history, { syncedAt, overview, tokens }) {
  const date = syncedAt.slice(0, 10);
  const cutoff = Date.parse(date) - 13 * DAY;
  const rows = history.filter((row) => row.date < date && Date.parse(row.date) >= cutoff);
  const { stars, commits } = overview.stats;
  rows.push({
    date,
    stars: stars.value,
    commits: commits.value,
    tokens: tokens.total,
    counts: { stars: stars.count, commits: commits.count, tokens: tokens.count },
  });
  return rows;
}
