import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/resaleProceeds';
export default function ResaleProceeds({price}){return <ScenarioPlanner title={"Resale proceeds"} description={"Estimate net cash from a hypothetical sale after selling fees and outstanding debt. Taxes are excluded."} labels={["Expected sale price (\u20b9)", "Selling fees (%)", "Outstanding loan (\u20b9)"]} defaults={["", "2", "0"]} calculate={calculate} price={price}/>;}
