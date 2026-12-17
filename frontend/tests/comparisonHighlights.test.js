import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lowestIds,differs} from '../src/utils/comparisonHighlights.js';
const rows=[{id:'1',property:{price:20}},{id:'2',property:{price:10}},{id:'3',property:null},{id:'4',property:{price:10}}];
test('ties and unavailable properties',()=>{assert.deepEqual(lowestIds(rows,'price'),['2','4']);assert.deepEqual(lowestIds(rows.slice(0,1),'price'),[]);});
test('unknown values are ignored',()=>{assert.equal(differs(rows,p=>p.price),true);assert.equal(differs(rows,p=>p.area),false);assert.deepEqual(lowestIds(rows,'unit'),[]);});
