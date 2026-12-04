export type ScoreResult = { deviation: number; points: number; rank: number };

export function calculateDeviation(estimate: number, reference: number): number {
  if (!Number.isFinite(estimate) || !Number.isFinite(reference)) return Number.POSITIVE_INFINITY;
  if (reference === 0) return Math.abs(estimate);
  return (Math.abs(estimate - reference) / Math.abs(reference)) * 100;
}

export function pointsForDeviation(deviation: number): number {
  if (deviation < 1) return 100;
  if (deviation < 5) return 80;
  if (deviation < 10) return 60;
  if (deviation < 20) return 40;
  if (deviation < 35) return 20;
  if (deviation < 50) return 10;
  return 0;
}

export function scoreEstimates(estimates: { teamId: string; value: number }[], reference: number): (ScoreResult & { teamId: string })[] {
  const sorted = estimates.map(item => ({
    teamId: item.teamId,
    deviation: calculateDeviation(item.value, reference),
    points: pointsForDeviation(calculateDeviation(item.value, reference)),
  })).sort((a, b) => a.deviation - b.deviation);
  let rank = 0;
  let previous: number | undefined;
  return sorted.map((item, index) => {
    if (previous === undefined || Math.abs(item.deviation - previous) > 1e-9) rank = index + 1;
    previous = item.deviation;
    return { ...item, rank };
  });
}
