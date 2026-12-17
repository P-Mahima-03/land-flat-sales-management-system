import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/cashReserve';
export default function CashReserve({price}){return <ScenarioPlanner title={"Cash reserve planning"} description={"Estimate cash needed at closing while retaining an emergency reserve."} labels={["Down payment (%)", "Closing expenses (\u20b9)", "Monthly essential spending (\u20b9)", "Reserve months", "Available cash (\u20b9)"]} defaults={["20", "0", "20000", "6", ""]} calculate={calculate} price={price}/>;}
