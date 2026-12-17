const KEY='landflat.recent.v1';
export function normalizeViews(value){if(!Array.isArray(value))return [];const seen=new Set();return value.flatMap(item=>{const id=String(item?.id??'');if(!/^[1-9]\d{0,18}$/.test(id)||seen.has(id)||typeof item.title!=='string'||!item.title.trim())return [];seen.add(id);return [{id,title:item.title.trim().slice(0,180)}];}).slice(0,8);}
export function readViews(storage=globalThis.localStorage){try{return normalizeViews(JSON.parse(storage.getItem(KEY)||'[]'));}catch{return [];}}
export function recordView(property,storage=globalThis.localStorage){const next=normalizeViews([property,...readViews(storage)]);storage.setItem(KEY,JSON.stringify(next));return next;}
export function clearViews(storage=globalThis.localStorage){storage.removeItem(KEY);}
