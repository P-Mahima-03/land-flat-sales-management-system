import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/appreciation';
export default function Appreciation({price}){return <ScenarioPlanner title={"Property appreciation scenarios"} description={"Explore hypothetical future values without treating growth as guaranteed."} labels={["Annual growth (%)", "Years"]} defaults={["5", "5"]} calculate={calculate} price={price}/>;}
