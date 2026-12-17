import React,{useState} from 'react';
import {catalog,findTools} from '../utils/buyerToolCatalog';
import PurchaseEstimate from './PurchaseEstimate';
import PurchaseBreakdown from './PurchaseBreakdown';
import BuyerBudget from './BuyerBudget';
import JointPurchase from './JointPurchase';
import CashReserve from './CashReserve';
import LoanPlanner from './LoanPlanner';
import LoanStress from './LoanStress';
import PaymentSchedule from './PaymentSchedule';
import SavingsTimeline from './SavingsTimeline';
import OfferPlanner from './OfferPlanner';
import RunningCosts from './RunningCosts';
import RentalYield from './RentalYield';
import BreakEvenRent from './BreakEvenRent';
import Appreciation from './Appreciation';
import ResaleProceeds from './ResaleProceeds';
import ConstructionBudget from './ConstructionBudget';
import RenovationAllowance from './RenovationAllowance';
const panels={PurchaseEstimate,PurchaseBreakdown,BuyerBudget,JointPurchase,CashReserve,LoanPlanner,LoanStress,PaymentSchedule,SavingsTimeline,OfferPlanner,RunningCosts,RentalYield,BreakEvenRent,Appreciation,ResaleProceeds,ConstructionBudget,RenovationAllowance};
export default function BuyerTools({price}){
 const [query,setQuery]=useState('');
 const visible=new Set(findTools(query).flatMap(g=>g.tools.map(t=>t.id)));
 return <details className="card" style={{padding:16,margin:'16px 0'}}><summary style={{cursor:'pointer',fontWeight:600}}>Buyer planning tools</summary><label>Find a planning tool<input className="form-control" type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><p role="status">{visible.size} tools found</p>{catalog.map(group=><section key={group.title} hidden={!group.tools.some(t=>visible.has(t.id))}><h4>{group.title}</h4>{group.tools.map(tool=>{const Panel=panels[tool.id];return <div key={tool.id} hidden={!visible.has(tool.id)}><Panel price={price}/></div>;})}</section>)}</details>;
}
