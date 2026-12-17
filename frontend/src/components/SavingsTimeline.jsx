import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/savingsTimeline';
export default function SavingsTimeline({price}){return <ScenarioPlanner title={"Savings timeline"} description={"Estimate how long it takes to save a target deposit without assuming investment returns."} labels={["Target deposit (%)", "Current savings (\u20b9)", "Monthly savings (\u20b9)"]} defaults={["20", "0", "10000"]} calculate={calculate} price={price}/>;}
