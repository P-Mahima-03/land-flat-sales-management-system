import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/loanStress.js';
test('computes expected values',()=>assert.deepEqual(calculate(120000,0,0,0,1),{'Current monthly payment (₹)':10000,'Stressed monthly payment (₹)':10000,'Additional monthly payment (₹)':0}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,20,39,2,20));assert.throws(()=>calculate('',0,0,0,0,0));});
