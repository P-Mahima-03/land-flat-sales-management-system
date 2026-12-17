import {test} from 'node:test';import assert from 'node:assert/strict';import {readNote,saveNote} from '../src/utils/viewingNotes.js';
test('notes remain isolated and can be removed',()=>{const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};saveNote(1,'Ask about water',s);assert.equal(readNote(1,s),'Ask about water');assert.equal(readNote(2,s),'');saveNote(1,' ',s);assert.equal(readNote(1,s),'');});
test('rejects oversized notes and invalid ids',()=>{assert.throws(()=>saveNote(1,'x'.repeat(2001)));assert.throws(()=>saveNote('../','x'));});
