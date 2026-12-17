const factors={SQ_FT:1,SQ_YARDS:9,SQ_METER:10.7639104167,ACRES:43560,HECTARE:107639.104167,CENTS:435.6,GUNTAS:1089};
export function convertArea(value,from,to){
  if(value==null||String(value).trim()===''||!Object.hasOwn(factors,from)||!Object.hasOwn(factors,to))return null;
  const n=Number(value);return Number.isFinite(n)&&n>=0?n*factors[from]/factors[to]:null;
}
export const areaUnits=Object.keys(factors);
export function listingArea(p){return p.propertyType==='FLAT'?{value:p.flatDetails?.totalAreaSqFt,unit:'SQ_FT'}:{value:p.landDetails?.landArea,unit:p.landDetails?.areaUnit};}
