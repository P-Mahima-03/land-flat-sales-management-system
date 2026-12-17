export const CHECK_ITEMS = [ ['title','Check title and ownership documents'],['access','Check road access and surroundings'],['utilities','Confirm electricity and water availability'],['measurements','Verify dimensions against documents'],['charges','Ask about taxes and other charges'],['condition','Inspect condition and potential repairs'] ];
const key=id=>`landflat.viewing.v1.${id}`;
export function normalizeChecklist(value){return Array.isArray(value)?CHECK_ITEMS.map(([id])=>id).filter(id=>value.includes(id)):[];}
export function readChecklist(id,storage=globalThis.localStorage){try{return normalizeChecklist(JSON.parse(storage.getItem(key(id))||'[]'));}catch{return [];}}
export function writeChecklist(id,value,storage=globalThis.localStorage){const normalized=normalizeChecklist(value);storage.setItem(key(id),JSON.stringify(normalized));return normalized;}
