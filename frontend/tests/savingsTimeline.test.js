import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/savingsTimeline.js';
test('computes expected values',()=>assert.deepEqual(calculate(1000,20,50,40),{'Target deposit (₹)':200,'Savings still needed (₹)':150,'Months needed':4}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,20,0,0));assert.throws(()=>calculate('',0,0,0));});
