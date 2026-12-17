import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/offerPlanner.js';
test('calculates expected amounts',()=>{assert.deepEqual(calculate(100,90,95),{'Difference from listing (₹)':10,'Discount (%)':10,'Remaining budget (₹)':5});});
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,0,10));assert.throws(()=>calculate('',0,0,0,0));});
