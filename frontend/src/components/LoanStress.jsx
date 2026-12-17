import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/loanStress';
export default function LoanStress({price}){return <ScenarioPlanner title={"Loan stress test"} description={"Compare monthly loan payments at a higher interest rate. Assumes a fixed term and excludes lender fees."} labels={["Down payment (%)", "Current annual rate (%)", "Rate increase (percentage points)", "Term (years)"]} defaults={["20", "8", "2", "20"]} calculate={calculate} price={price}/>;}
