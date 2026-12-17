import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/purchaseBreakdown.js';
test('computes expected values',()=>assert.deepEqual(calculate(100,5,10),{'Negotiated price (₹)':90,'Extra fees (₹)':5,'Total purchase amount (₹)':95}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,5,101));assert.throws(()=>calculate('',0,0,0));});
