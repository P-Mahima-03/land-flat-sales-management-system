import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/runningCosts.js';
test('calculates expected amounts',()=>{assert.deepEqual(calculate(120000,100,120,120,960),{'Annual running costs (₹)':2400,'Monthly average (₹)':200,'Annual cost as price (%)':2});});
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,-1,0,0,0));assert.throws(()=>calculate('',0,0,0,0));});
