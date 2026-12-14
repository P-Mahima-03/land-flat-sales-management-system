export const SHORTLIST_KEY = 'landflat.compare.v1';
export const SHORTLIST_EVENT = 'landflat:compare';
export const SHORTLIST_LIMIT = 4;

export function normalizeIds(values) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.map(String).filter(id => /^[1-9]\d{0,18}$/.test(id)))].slice(0, SHORTLIST_LIMIT);
}

export function changeShortlist(values, id) {
  const current = normalizeIds(values);
  const key = String(id);
  if (!/^[1-9]\d{0,18}$/.test(key)) return { ids: current, error: 'Invalid property' };
  if (current.includes(key)) return { ids: current.filter(value => value !== key), error: '' };
  if (current.length >= SHORTLIST_LIMIT) return { ids: current, error: 'Compare up to four properties at once.' };
  return { ids: [...current, key], error: '' };
}

export function readShortlist(storage) {
  try { return normalizeIds(JSON.parse((storage ?? globalThis.localStorage).getItem(SHORTLIST_KEY) || '[]')); }
  catch { return []; }
}

export function saveShortlist(ids, storage = globalThis.localStorage) {
  const normalized = normalizeIds(ids);
  storage.setItem(SHORTLIST_KEY, JSON.stringify(normalized));
  return normalized;
}
