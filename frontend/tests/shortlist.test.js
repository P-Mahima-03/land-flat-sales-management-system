import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIds, changeShortlist, readShortlist, saveShortlist } from '../src/utils/shortlist.js';
import { areaInSquareFeet, unitPrice } from '../src/utils/comparison.js';
import { validateFilters } from '../src/utils/searchFilters.js';

test('shortlist removes duplicates and invalid IDs', () => {
  assert.deepEqual(normalizeIds([1, '1', 0, -1, 'abc', 2, 3, 4, 5]), ['1','2','3','4']);
});
test('shortlist caps selection and removes existing IDs', () => {
  assert.ok(changeShortlist([1,2,3,4], 5).error);
  assert.deepEqual(changeShortlist([1,2], 1).ids, ['2']);
  assert.deepEqual(changeShortlist([], 8).ids, ['8']);
});
test('storage survives malformed content', () => {
  let value = '{broken';
  const storage = { getItem: () => value, setItem: (_, next) => { value = next; } };
  assert.deepEqual(readShortlist(storage), []);
  saveShortlist([2,3], storage);
  assert.deepEqual(readShortlist(storage), ['2','3']);
});
test('compares normalized area and price', () => {
  const p = { propertyType: 'LAND', price: 90000, landDetails: { landArea: 100, areaUnit: 'SQ_YARDS' } };
  assert.equal(areaInSquareFeet(p), 900);
  assert.equal(unitPrice(p), 100);
  assert.equal(unitPrice({ price: 100, propertyType: 'LAND' }), null);
  assert.equal(areaInSquareFeet({ propertyType: 'LAND', landDetails: { landArea: 2, areaUnit: 'GUNTAS' } }), 2178);
  assert.equal(areaInSquareFeet({ propertyType: 'FLAT', flatDetails: { totalAreaSqFt: 1200 } }), 1200);
});
test('validates search ranges including zero', () => {
  assert.equal(validateFilters({ minPrice: '0', maxPrice: '1' }), '');
  assert.match(validateFilters({ minPrice: '9', maxPrice: '1' }), /Minimum price/);
  assert.match(validateFilters({ minArea: '-1' }), /non-negative area/);
  assert.match(validateFilters({ location: 'x'.repeat(151) }), /150/);
});
