const key=id=>{if(!/^[1-9]\d{0,18}$/.test(String(id)))throw new Error('Invalid listing');return `landflat.notes.v1.${id}`;};
export function readNote(id,storage=globalThis.localStorage){try{return (storage.getItem(key(id))||'').slice(0,2000);}catch{return '';}}
export function saveNote(id,note,storage=globalThis.localStorage){if(typeof note!=='string'||note.length>2000)throw new Error('Notes must be at most 2000 characters');if(note.trim())storage.setItem(key(id),note);else storage.removeItem(key(id));}
