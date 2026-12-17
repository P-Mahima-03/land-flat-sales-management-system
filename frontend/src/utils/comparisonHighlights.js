import {unitPrice} from './comparison.js';
export function lowestIds(results, metric) {
  const candidates=results.flatMap(({id,property})=>{
    if (!property) return [];
    const raw=metric==='unit'?unitPrice(property):property.price;
    if (raw == null || raw === '') return [];
    const value=Number(raw);
    return Number.isFinite(value)&&value>=0?[{id,value}]:[];
  });
  if(candidates.length<2)return [];
  const min=Math.min(...candidates.map(c=>c.value));
  return candidates.filter(c=>c.value===min).map(c=>c.id);
}
export function differs(results, getter){
  const values=results.filter(r=>r.property).map(r=>getter(r.property)).filter(v=>v!=null&&v!==''&&v!=='Not provided');
  return new Set(values.map(String)).size>1;
}
