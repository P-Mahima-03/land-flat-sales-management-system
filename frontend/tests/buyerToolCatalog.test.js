import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalog,findTools} from '../src/utils/buyerToolCatalog.js';
test('catalog has unique tools and empty query restores all',()=>{const ids=catalog.flatMap(g=>g.tools.map(t=>t.id));assert.equal(ids.length,17);assert.equal(new Set(ids).size,ids.length);assert.deepEqual(findTools('  '),catalog);});
test('search supports category and multiple case-insensitive words',()=>{assert.equal(findTools('FINANCING').length,1);assert.deepEqual(findTools('rental break').flatMap(g=>g.tools.map(t=>t.id)),['BreakEvenRent']);assert.deepEqual(findTools('missing'),[]);});
