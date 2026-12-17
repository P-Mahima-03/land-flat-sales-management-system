import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/resaleProceeds.js';
test('computes expected values',()=>assert.deepEqual(calculate(100,150,10,20),{'Selling fees (₹)':15,'Net sale proceeds (₹)':115,'Price change before costs (₹)':50}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,150,101,0));assert.throws(()=>calculate('',0,0,0));});
