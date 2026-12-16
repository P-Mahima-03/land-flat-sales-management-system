export const PROPERTY_LINK_FEEDBACK_DURATION = 2500;

export function schedulePropertyLinkFeedbackClear(
  setFeedback,
  schedule = setTimeout,
  cancel = clearTimeout
) {
  const timeoutId = schedule(() => setFeedback(null), PROPERTY_LINK_FEEDBACK_DURATION);
  return () => cancel(timeoutId);
}

export async function copyPropertyLink(url, getClipboard = () => globalThis.navigator?.clipboard) {
  try {
    const clipboard = getClipboard();
    if (typeof clipboard?.writeText !== 'function') {
      return { status: 'fallback', url };
    }

    await clipboard.writeText(url);
    return { status: 'copied' };
  } catch {
    return { status: 'fallback', url };
  }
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
