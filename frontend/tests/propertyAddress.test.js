import test from 'node:test';
import assert from 'node:assert/strict';
import { copyTextToClipboard, getPropertyAddressFeedback } from '../src/utils/propertyLink.js';

test('copies the rendered property address successfully', async () => {
  const address = '14 Lake Road, North Ward, Hill District, Tamil Nadu - 600001';
  let copiedText;

  const result = await copyTextToClipboard(address, () => ({
    writeText: async (text) => { copiedText = text; }
  }));

  assert.equal(copiedText, address);
  assert.deepEqual(result, { status: 'copied' });
  assert.deepEqual(getPropertyAddressFeedback(result.status), {
    role: 'status',
    message: 'Address copied!'
  });
});

test('provides a selectable address fallback when clipboard access fails', async () => {
  const address = '14 Lake Road, North Ward';

  const result = await copyTextToClipboard(address, () => ({
    writeText: async () => { throw new Error('denied'); }
  }));

  assert.deepEqual(result, { status: 'fallback', text: address });
  assert.deepEqual(getPropertyAddressFeedback(result.status), {
    role: 'status',
    message: 'Clipboard unavailable. Select and copy the address below.'
  });
});
