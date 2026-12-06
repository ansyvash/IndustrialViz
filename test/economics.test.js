import test from 'node:test';
import assert from 'node:assert/strict';
import sample from '../examples/hors.json' with {type: 'json'};
import {estimate} from '../src/economics.js';

test('HORS worked example', () => {
  assert.deepEqual(estimate(sample), {mismatchVolume: 3, priceGap: 600, perTruck: 1800, perMonth: 36000, perYear: 432000});
});
test('monthly exposure is proportional to volume, including partial loads', () => {
  assert.equal(estimate({...sample, monthlyVolume: 7.5}).perMonth, 450);
});
test('all or none of the load can be downgraded', () => {
  assert.equal(estimate({...sample, mismatchPercent: 0}).perYear, 0);
  assert.equal(estimate({...sample, mismatchPercent: 100}).perTruck, 18000);
});
test('reject data outside the overpayment model', () => {
  for (const change of [{truckVolume: 0}, {mismatchPercent: 101}, {actualGradePrice: 3900}, {monthlyVolume: -1}, {invoicedPrice: NaN}]) {
    assert.throws(() => estimate({...sample, ...change}), RangeError);
  }
});
