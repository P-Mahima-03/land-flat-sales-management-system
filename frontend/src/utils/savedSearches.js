const KEY='landflat.savedSearches.v1';
export function normalizeSearches(items){if(!Array.isArray(items))return [];const seen=new Set();return items.flatMap(item=>{if(typeof item?.url!=='string'||item.url.length>2048||!/^\/(properties|lands|flats)(\?|$)/.test(item.url)||seen.has(item.url))return [];seen.add(item.url);return [{url:item.url,label:typeof item.label==='string'&&item.label.trim()?item.label.trim().slice(0,80):'Saved search'}];}).slice(0,10);}
export function readSearches(storage=globalThis.localStorage){try{return normalizeSearches(JSON.parse(storage.getItem(KEY)||'[]'));}catch{return [];}}
export function saveSearches(items,storage=globalThis.localStorage){const next=normalizeSearches(items);storage.setItem(KEY,JSON.stringify(next));return next;}
