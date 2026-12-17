import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../src/utils/jointPurchase.js';
test('computes expected values',()=>assert.deepEqual(calculate(1000,25,200),{'Combined purchase cost (₹)':1200,'Buyer A contribution (₹)':300,'Buyer B contribution (₹)':900}));
test('rejects invalid assumptions',()=>{assert.throws(()=>calculate(100,101,0));assert.throws(()=>calculate('',0,0,0,0,0));});
