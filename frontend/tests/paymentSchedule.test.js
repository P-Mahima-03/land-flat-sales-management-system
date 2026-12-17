import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/paymentSchedule.js';
test('calculates expected amounts',()=>{assert.deepEqual(calculate(120000,20,12),{'Initial payment (₹)':24000,'Remaining balance (₹)':96000,'Each instalment (₹)':8000});});
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,20,0));assert.throws(()=>calculate('',0,0,0,0));});
