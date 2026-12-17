import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/runningCosts';
export default function RunningCosts({price}){return <ScenarioPlanner title={"Ownership running costs"} description={"Estimate recurring costs independently of loan repayments."} labels={["Monthly maintenance (\u20b9)", "Annual property tax (\u20b9)", "Annual insurance (\u20b9)", "Annual repairs (\u20b9)"]} defaults={["0", "0", "0", "0"]} calculate={calculate} price={price}/>;}
