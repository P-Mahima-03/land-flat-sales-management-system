import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { propertyApi } from '../api/endpoints';
import { useShortlist } from '../hooks/useShortlist';
import { areaInSquareFeet, unitPrice, displayNumber } from '../utils/comparison';
import { formatPrice } from '../components/PropertyCard';
import './CompareProperties.css';
import ComparisonHighlights from '../components/ComparisonHighlights';
import {differs} from '../utils/comparisonHighlights';

const rows = [
  ['Type', p => p.propertyType],
  ['Price', p => p.price == null ? 'Not provided' : formatPrice(p.price)],
  ['Location', p => [p.location, p.city, p.state].filter(Boolean).join(', ')],
  ['Area (sq ft)', p => displayNumber(areaInSquareFeet(p))],
  ['Price per sq ft (₹)', p => displayNumber(unitPrice(p))],
  ['Status', p => p.status],
  ['Bedrooms', p => p.flatDetails?.bhk],
  ['Land type', p => p.landDetails?.landType],
  ['Facing', p => p.landDetails?.facingDirection || p.flatDetails?.facingDirection],
];

export default function CompareProperties() {
  const { ids, toggle, clear, error } = useShortlist();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const signature = ids.join(',');
  useEffect(() => {
    let active = true;
    const selected = signature ? signature.split(',') : [];
    setLoading(selected.length > 0);
    setResults([]);
    Promise.all(selected.map(async id => {
      try {
        const response = await propertyApi.getById(id);
        if (!response.success || !response.data) throw new Error('Listing unavailable');
        return { id, property: response.data };
      } catch { return { id, property: null }; }
    })).then(values => {
      if (active) { setResults(values); setLoading(false); }
    });
    return () => { active = false; };
  }, [signature, retry]);
  return <section className="container compare-page">
    <h1>Compare properties</h1>
    <p>Compare up to four listings. Area is normalized to square feet where units are known.</p>
    <div className="compare-actions">
      <Link to="/properties" className="btn btn-primary">Browse properties</Link>
      {ids.length > 0 && <button type="button" className="btn btn-outline" onClick={clear}>Clear comparison</button>}
    </div>
    {!loading && results.length > 1 && <><ComparisonHighlights results={results}/><label><input type="checkbox" checked={differencesOnly} onChange={e=>setDifferencesOnly(e.target.checked)}/> Show differing specifications only</label></>}
    {error && <p role="alert">{error}</p>}
    {ids.length === 0 ? <p>Your comparison list is empty.</p> : loading ? <p role="status">Loading listings…</p> :
      <div className="compare-scroll"><table className="compare-table">
        <caption>Selected property specifications</caption>
        <thead><tr><th scope="col">Specification</th>{results.map(({ id, property }) => <th scope="col" key={id}>
          {property ? <Link to={`/properties/${id}`}>{property.title}</Link> : `Listing ${id} unavailable`}
          <button className="btn btn-outline btn-sm" type="button" onClick={() => toggle(id)}>Remove</button>
        </th>)}</tr></thead>
        <tbody>{rows.filter(([,value])=>!differencesOnly || differs(results,value)).map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{results.map(({ id, property }) =>
          <td key={id}>{property ? value(property) ?? 'Not applicable' : 'Unavailable'}</td>)}</tr>)}</tbody>
      </table></div>}
    {!loading && results.some(item => !item.property) && <button type="button" className="btn btn-outline" onClick={() => setRetry(n => n + 1)}>Retry unavailable listings</button>}
  </section>;
}
