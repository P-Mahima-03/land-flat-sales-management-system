import test from 'node:test';
import assert from 'node:assert/strict';
import {
  copyPropertyLink,
  getPropertyLinkFeedback,
  PROPERTY_LINK_FEEDBACK_DURATION,
  schedulePropertyLinkFeedbackClear
} from '../src/utils/propertyLink.js';

test('copies the current property URL through the Clipboard API', async () => {
  const url = 'https://example.test/properties/42?source=listing';
  let copiedUrl;
  const result = await copyPropertyLink(url, () => ({
    writeText: async (value) => { copiedUrl = value; }
  }));

  assert.equal(copiedUrl, url);
  assert.deepEqual(result, { status: 'copied' });
});

test('returns a manual-copy fallback when clipboard access is missing or fails', async () => {
  const url = 'https://example.test/properties/42';

  assert.deepEqual(await copyPropertyLink(url, () => undefined), { status: 'fallback', url });
  assert.deepEqual(
    await copyPropertyLink(url, () => ({ writeText: async () => { throw new Error('denied'); } })),
    { status: 'fallback', url }
  );
});

test('provides accessible feedback and keeps success feedback temporary', () => {
  assert.deepEqual(getPropertyLinkFeedback('copied'), {
    role: 'status',
    message: 'Property link copied!'
  });
  assert.deepEqual(getPropertyLinkFeedback('fallback'), {
    role: 'status',
    message: 'Clipboard unavailable. Select and copy the property link below.'
  });
  assert.equal(getPropertyLinkFeedback(null), null);

  let onTimeout;
  let scheduledDelay;
  let clearedTimer;
  let feedback = 'copied';
  const cleanup = schedulePropertyLinkFeedbackClear(
    (value) => { feedback = value; },
    (callback, delay) => {
      onTimeout = callback;
      scheduledDelay = delay;
      return 7;
    },
    (timerId) => { clearedTimer = timerId; }
  );

  assert.equal(scheduledDelay, PROPERTY_LINK_FEEDBACK_DURATION);
  onTimeout();
  assert.equal(feedback, null);
  cleanup();
  assert.equal(clearedTimer, 7);
});
