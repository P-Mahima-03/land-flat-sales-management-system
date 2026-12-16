import test from 'node:test';
import assert from 'node:assert/strict';
import { printPropertyDetails } from '../src/utils/propertyPrint.js';

test('opens the browser print dialog when requested', () => {
  let printCalls = 0;

  printPropertyDetails(() => { printCalls += 1; });

  assert.equal(printCalls, 1);
});
