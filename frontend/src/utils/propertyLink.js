export const PROPERTY_LINK_FEEDBACK_DURATION = 2500;

export function scheduleCopyFeedbackClear(
  setFeedback,
  schedule = setTimeout,
  cancel = clearTimeout
) {
  const timeoutId = schedule(() => setFeedback(null), PROPERTY_LINK_FEEDBACK_DURATION);
  return () => cancel(timeoutId);
}

export async function copyTextToClipboard(text, getClipboard = () => globalThis.navigator?.clipboard) {
  try {
    const clipboard = getClipboard();
    if (typeof clipboard?.writeText !== 'function') {
      return { status: 'fallback', text };
    }

    await clipboard.writeText(text);
    return { status: 'copied' };
  } catch {
    return { status: 'fallback', text };
  }
}

export async function copyPropertyLink(url, getClipboard) {
  const result = await copyTextToClipboard(url, getClipboard);
  return result.status === 'fallback' ? { status: 'fallback', url: result.text } : result;
}

export function getPropertyLinkFeedback(status) {
  if (status === 'copied') {
    return { role: 'status', message: 'Property link copied!' };
  }

  if (status === 'fallback') {
    return { role: 'status', message: 'Clipboard unavailable. Select and copy the property link below.' };
  }

  return null;
}

export function getPropertyAddressFeedback(status) {
  if (status === 'copied') {
    return { role: 'status', message: 'Address copied!' };
  }

  if (status === 'fallback') {
    return { role: 'status', message: 'Clipboard unavailable. Select and copy the address below.' };
  }

  return null;
}
