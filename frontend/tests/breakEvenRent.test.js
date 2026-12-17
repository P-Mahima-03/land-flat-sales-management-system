import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/breakEvenRent.js';
test('computes expected values',()=>assert.deepEqual(calculate(120000,500,0,0),{'Annual cash expenses (₹)':6000,'Break-even monthly rent (₹)':500,'Break-even gross annual yield (%)':5}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,10,0,12));assert.throws(()=>calculate('',0,0,0,0,0));});
