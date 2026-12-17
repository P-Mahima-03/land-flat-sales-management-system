import React,{useState} from 'react';
import {CHECK_ITEMS,readChecklist,writeChecklist} from '../utils/viewingChecklist';
export default function ViewingChecklist({id}){
  const [done,setDone]=useState(()=>readChecklist(id)),[error,setError]=useState('');
  const update=next=>{setDone(next);try{writeChecklist(id,next);setError('');}catch{setError('Checklist could not be saved on this device.');}};
  return <section className="card" style={{padding:20,margin:'20px 0'}}><h3>Viewing checklist</h3><p>Personal checklist, saved on this browser only. Not a legal verification.</p><p>{done.length} of {CHECK_ITEMS.length} checked</p><progress value={done.length} max={CHECK_ITEMS.length}/>{CHECK_ITEMS.map(([key,label])=><label key={key} style={{display:'block',margin:'10px 0'}}><input type="checkbox" checked={done.includes(key)} onChange={()=>update(done.includes(key)?done.filter(x=>x!==key):[...done,key])}/> {label}</label>)}<button type="button" className="btn btn-outline" onClick={()=>update([])}>Reset checklist</button>{error&&<p role="alert">{error}</p>}</section>;
}
