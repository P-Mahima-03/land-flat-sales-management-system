import React from 'react';
import {lowestIds} from '../utils/comparisonHighlights';
import {Link} from 'react-router-dom';
export default function ComparisonHighlights({results}){
  const metrics=[['Lowest listed price','price'],['Lowest price per sq ft','unit']];
  return <section className="card" style={{padding:16,margin:'16px 0'}}><h2>Comparison highlights</h2>{metrics.map(([label,metric])=>{const ids=lowestIds(results,metric);return <p key={metric}><strong>{label}: </strong>{ids.length?ids.map((id,i)=><React.Fragment key={id}>{i>0?', ':''}<Link to={`/properties/${id}`}>{results.find(r=>r.id===id).property.title}</Link></React.Fragment>):'Not enough comparable data'}</p>;})}<small>Price alone does not establish property quality or value.</small></section>;
}
