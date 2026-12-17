import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/constructionBudget.js';
test('computes expected values',()=>assert.deepEqual(calculate(1000,10,20,10),{'Construction cost (₹)':200,'Contingency (₹)':20,'Combined property and construction (₹)':1220}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,0,20,10));assert.throws(()=>calculate('',0,0,0));});
