import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/cashReserve.js';
test('computes expected values',()=>assert.deepEqual(calculate(1000,20,50,100,3,600),{'Emergency reserve (₹)':300,'Cash required (₹)':550,'Cash surplus or shortfall (₹)':50}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,101,0,0,0,0));assert.throws(()=>calculate('',0,0,0,0,0));});
