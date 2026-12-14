import test from 'node:test';
import assert from 'node:assert/strict';
import { estimatePurchase } from '../src/utils/purchaseEstimate.js';
test('calculates total and initial funds independently', () => {
  assert.deepEqual(estimatePurchase(5000000, 20, 7, 10000), { upfront: 1000000, registrationCost: 350000, remaining: 4000000, total: 5360000, initialCash: 1360000 });
});
test('allows cash purchases with no extra fees', () => {
  assert.equal(estimatePurchase(100000, 100, 0).remaining, 0);
});
test('rejects negative values, invalid numbers and percentages above 100', () => {
  for (const args of [[-1, 20, 5], [100, 101, 0], [100, 20, 101], [100, 20, 5, -1], ['bad', 20, 5]]) assert.throws(() => estimatePurchase(...args));
});
