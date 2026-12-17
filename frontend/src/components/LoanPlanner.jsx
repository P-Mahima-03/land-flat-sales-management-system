import React, {useState} from 'react';
import {loanEstimate} from '../utils/loanEstimate';
const money = v => v.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
export default function LoanPlanner({price}) {
  const [deposit,setDeposit]=useState('20'), [rate,setRate]=useState('8'), [years,setYears]=useState('20');
  let result,error; try {result=loanEstimate(price,deposit,rate,years);} catch(e){error=e.message;}
  return <section className="card" style={{padding:20,margin:'20px 0'}}><h3>Home loan planner</h3><p>Illustrative estimates only; enter your lender's own terms. Fees are excluded.</p>
    {[["Down payment (%)",deposit,setDeposit,0,100],["Annual interest (%)",rate,setRate,0,40],["Term (years)",years,setYears,1,40]].map(([label,value,set,min,max])=><label key={label} style={{display:'block',marginBottom:8}}>{label}<input className="form-control" type="number" min={min} max={max} step={label.startsWith('Term')?1:0.1} value={value} onChange={e=>set(e.target.value)}/></label>)}
    {error?<p role="alert">{error}</p>:<dl><dt>Loan amount</dt><dd>{money(result.principal)}</dd><dt>Monthly payment</dt><dd>{money(result.monthly)}</dd><dt>Total interest</dt><dd>{money(result.interest)}</dd><dt>Total loan repayment</dt><dd>{money(result.total)}</dd></dl>}</section>;
}
