import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/appreciation.js';
test('calculates expected amounts',()=>{assert.equal(calculate(100,10,2)['Hypothetical future value (₹)'].toFixed(2),'121.00');});
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,5,51));assert.throws(()=>calculate('',0,0,0,0));});
