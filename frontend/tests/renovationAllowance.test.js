import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/renovationAllowance.js';
test('computes expected values',()=>assert.deepEqual(calculate(1000,200,25,1400),{'Renovation plus contingency (₹)':250,'Total planned cost (₹)':1250,'Budget remaining (₹)':150}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,20,101,200));assert.throws(()=>calculate('',0,0,0));});
