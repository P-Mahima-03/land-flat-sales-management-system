import React from 'react';
import { useShortlist } from '../hooks/useShortlist';

export default function CompareButton({ propertyId }) {
  const { ids, error, toggle } = useShortlist();
  const selected = ids.includes(String(propertyId));
  return <div style={{ marginTop: 12 }}>
    <button type="button" className="btn btn-outline btn-sm" aria-pressed={selected}
      onClick={() => toggle(propertyId)}>{selected ? 'Remove from comparison' : 'Add to comparison'}</button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
