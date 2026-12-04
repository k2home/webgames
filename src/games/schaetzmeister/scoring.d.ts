export type ScoreResult = { deviation: number; points: number; rank: number };
export function calculateDeviation(estimate: number, reference: number): number;
export function pointsForDeviation(deviation: number): number;
export function scoreEstimates(estimates: { teamId: string; value: number }[], reference: number): (ScoreResult & { teamId: string })[];
