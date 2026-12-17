import React,{useState} from 'react';
export default function ScenarioPlanner({title,description,labels,defaults,calculate,price}){
 const [values,setValues]=useState(defaults);
 let result,error;
 try{result=calculate(price,...values);}catch(e){error=e.message;}
 return <details className="card" style={{padding:16,margin:'16px 0'}}><summary style={{cursor:'pointer',fontWeight:600}}>{title}</summary><p>{description}</p>{labels.map((label,i)=><label key={label} style={{display:'block',marginBottom:8}}>{label}<input type="number" min="0" step="any" className="form-control" value={values[i]} onChange={e=>setValues(old=>old.map((v,j)=>i===j?e.target.value:v))}/></label>)}<div aria-live="polite">{error?<p>{error}</p>:<dl>{Object.entries(result).map(([label,value])=><React.Fragment key={label}><dt>{label}</dt><dd>{value.toLocaleString('en-IN',{maximumFractionDigits:2})}</dd></React.Fragment>)}</dl>}</div><button type="button" className="btn btn-outline" onClick={()=>setValues(defaults)}>Reset</button></details>;
}
