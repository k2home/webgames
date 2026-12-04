import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDeviation, pointsForDeviation, scoreEstimates } from '../src/games/schaetzmeister/scoring.js';

test('relative deviation is calculated correctly', () => {
  assert.equal(calculateDeviation(110, 100), 10);
  assert.equal(calculateDeviation(90, 100), 10);
});
test('zero reference uses absolute deviation and only exact hits score', () => {
  assert.equal(calculateDeviation(12, 0), 12);
  assert.equal(scoreEstimates([{ teamId: 'exact', value: 0 }, { teamId: 'near', value: 1 }], 0).find(item => item.teamId === 'exact').points, 100);
  assert.equal(scoreEstimates([{ teamId: 'near', value: 1 }], 0)[0].points, 0);
});
test('distance bands award the configured points', () => {
  assert.deepEqual([0, 1, 5, 10, 20, 35, 50].map(pointsForDeviation), [100, 80, 60, 40, 20, 10, 0]);
});
test('equal deviations receive the same rank and points', () => {
  const result = scoreEstimates([{ teamId: 'a', value: 90 }, { teamId: 'b', value: 110 }, { teamId: 'c', value: 150 }], 100);
  assert.equal(result[0].rank, 1);
  assert.equal(result[1].rank, 1);
  assert.equal(result[0].points, result[1].points);
  assert.equal(result[2].rank, 3);
});
