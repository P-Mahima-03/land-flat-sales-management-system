import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/purchaseBreakdown';
export default function PurchaseBreakdown({price}){return <ScenarioPlanner title={"Purchase price breakdown"} description={"Estimate the final purchase amount with buyer-entered fees and discounts."} labels={["Registration and other fees (\u20b9)", "Negotiated discount (\u20b9)"]} defaults={["0", "0"]} calculate={calculate} price={price}/>;}
