import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loanEstimate} from '../src/utils/loanEstimate.js';
test('zero interest and full deposit', () => { assert.equal(loanEstimate(120000,0,0,1).monthly,10000); assert.equal(loanEstimate(100,100,8,20).monthly,0); });
test('amortization and invalid inputs', () => { const r=loanEstimate(1000000,20,8,20); assert.ok(Math.abs(r.monthly-6691.52)<1); assert.ok(r.interest>0); for(const v of ['',-1,41,Infinity]) assert.throws(()=>loanEstimate(100,20,v,20)); });
