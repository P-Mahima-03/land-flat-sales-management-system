import {test} from 'node:test';import assert from 'node:assert/strict';import {buyerBudget} from '../src/utils/buyerBudget.js';
test('includes additional costs',()=>assert.deepEqual(buyerBudget(100000,20,1000,2000,3000),{upfront:26000,loan:80000,total:106000}));
test('rejects invalid amounts',()=>{for(const d of [-1,101,'',Infinity])assert.throws(()=>buyerBudget(100,d,0,0,0));assert.throws(()=>buyerBudget(100,20,-1,0,0));});
