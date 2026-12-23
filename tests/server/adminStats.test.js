import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRiskDistribution } from '../../server/src/controllers/adminController.js';
import { RISK_LEVELS } from '../../src/detection/types.js';

test('buildRiskDistribution counts all detection engine risk levels including LOW_INCONCLUSIVE and ELEVATED', () => {
  const rows = [
    { _id: RISK_LEVELS.LOW_INCONCLUSIVE, count: 14 },
    { _id: RISK_LEVELS.ELEVATED, count: 7 },
    { _id: RISK_LEVELS.HIGH, count: 5 },
    { _id: RISK_LEVELS.CRITICAL, count: 3 },
  ];

  const dist = buildRiskDistribution(rows);

  assert.equal(dist.LOW_INCONCLUSIVE, 14);
  assert.equal(dist.ELEVATED, 7);
  assert.equal(dist.HIGH, 5);
  assert.equal(dist.CRITICAL, 3);
  assert.equal(dist.LOW, 0);
  assert.equal(dist.MEDIUM, 0);
});

test('buildRiskDistribution preserves legacy LOW/MEDIUM counts and ignores unknown/null levels', () => {
  const rows = [
    { _id: 'LOW', count: 2 },
    { _id: 'MEDIUM', count: 4 },
    { _id: null, count: 9 },
    { _id: 'UNKNOWN_LEVEL', count: 1 },
  ];

  const dist = buildRiskDistribution(rows);

  assert.equal(dist.LOW, 2);
  assert.equal(dist.MEDIUM, 4);
  assert.equal(dist.LOW_INCONCLUSIVE, 0);
  assert.equal(dist.ELEVATED, 0);
  assert.equal(dist.HIGH, 0);
  assert.equal(dist.CRITICAL, 0);
});
