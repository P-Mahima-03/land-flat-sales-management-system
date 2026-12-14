import { useEffect, useState } from 'react';
import { changeShortlist, readShortlist, saveShortlist, SHORTLIST_EVENT, SHORTLIST_KEY } from '../utils/shortlist.js';

export function useShortlist() {
  const [ids, setIds] = useState(readShortlist);
  const [error, setError] = useState('');
  useEffect(() => {
    const refresh = event => {
      if (event.type !== 'storage' || event.key === SHORTLIST_KEY || event.key === null) setIds(readShortlist());
    };
    window.addEventListener('storage', refresh);
    window.addEventListener(SHORTLIST_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(SHORTLIST_EVENT, refresh);
    };
  }, []);
  const persist = values => {
    try {
      setIds(saveShortlist(values));
      setError('');
      window.dispatchEvent(new Event(SHORTLIST_EVENT));
    } catch { setError('Unable to save your comparison list in this browser.'); }
  };
  const toggle = id => {
    const result = changeShortlist(readShortlist(), id);
    if (result.error) setError(result.error);
    else persist(result.ids);
  };
  return { ids, error, toggle, clear: () => persist([]) };
}
