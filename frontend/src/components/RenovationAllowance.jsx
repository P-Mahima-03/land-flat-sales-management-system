import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/renovationAllowance';
export default function RenovationAllowance({price}){return <ScenarioPlanner title={"Renovation allowance"} description={"Estimate a separate renovation allowance and remaining cash budget."} labels={["Renovation allowance (\u20b9)", "Contingency (%)", "Available total budget (\u20b9)"]} defaults={["50000", "10", ""]} calculate={calculate} price={price}/>;}
