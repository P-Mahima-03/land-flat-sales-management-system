import {test} from 'node:test';import assert from 'node:assert/strict';import {convertArea,listingArea} from '../src/utils/areaConverter.js';
test('converts acres and yards',()=>{assert.equal(convertArea(1,'ACRES','SQ_FT'),43560);assert.equal(convertArea(9,'SQ_FT','SQ_YARDS'),1);assert.equal(convertArea(1,'GUNTAS','SQ_FT'),1089);assert.equal(convertArea(1,'CENTS','SQ_FT'),435.6);});
test('rejects missing and unknown measurements',()=>{assert.equal(convertArea('', 'SQ_FT','ACRES'),null);assert.equal(convertArea(2,'bad','ACRES'),null);assert.equal(convertArea(-1,'ACRES','SQ_FT'),null);});
test('reads flat area',()=>assert.deepEqual(listingArea({propertyType:'FLAT',flatDetails:{totalAreaSqFt:100}}),{value:100,unit:'SQ_FT'}));
