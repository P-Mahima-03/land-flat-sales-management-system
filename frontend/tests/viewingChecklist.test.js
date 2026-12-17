import {test} from 'node:test';import assert from 'node:assert/strict';
import {readChecklist,writeChecklist,normalizeChecklist} from '../src/utils/viewingChecklist.js';
test('only valid unique tasks survive',()=>assert.deepEqual(normalizeChecklist(['access','unknown','access','title']),['title','access']));
test('listing isolation and damaged storage',()=>{const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};writeChecklist(1,['title'],s);assert.deepEqual(readChecklist(1,s),['title']);assert.deepEqual(readChecklist(2,s),[]);m.set('landflat.viewing.v1.1','{');assert.deepEqual(readChecklist(1,s),[]);});
