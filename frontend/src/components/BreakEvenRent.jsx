import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/breakEvenRent';
export default function BreakEvenRent({price}){return <ScenarioPlanner title={"Rental break-even rent"} description={"Estimate rent required to cover annual ownership and financing costs, accounting for vacancy."} labels={["Monthly loan payment (\u20b9)", "Annual operating costs (\u20b9)", "Vacant months per year"]} defaults={["10000", "12000", "1"]} calculate={calculate} price={price}/>;}
