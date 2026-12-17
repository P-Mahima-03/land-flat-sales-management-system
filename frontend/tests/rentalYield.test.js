import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/rentalYield.js';
test('calculates expected amounts',()=>{assert.deepEqual(calculate(1000000,10000,2,10000),{'Gross annual rent (₹)':120000,'Net annual income (₹)':90000,'Net yield (%)':9});});
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,10,13,0));assert.throws(()=>calculate('',0,0,0,0));});
